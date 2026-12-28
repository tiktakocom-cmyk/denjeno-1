import './index.css';
import { SITE_URL } from './content/contact';
import { CONTACT, ESTIMATOR } from './content/site';
import { METERS, MATERIALS, TIERS, RATE_RANGE_TEXT, clampMeters, estimate, estimateWhatsAppUrl } from './content/pricing';
import { MESSAGES, NETWORK_FAILURE, buildWhatsAppUrl, interpretResponse, newSubmissionId, validateContact, type FormStatus, type FieldProblem } from './lib/contactForm';
import { toFa, toLatinDigits } from './lib/format';

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

function initHeader() {
  const mobileIcon = get<HTMLTemplateElement>('mobile-menu-close-icon');
  const toggle = (id: string) => document.querySelector<HTMLButtonElement>(`button[aria-controls="${id}"]`)!;
  const menuButton = toggle('mobile-menu');
  const originalIcon = menuButton.querySelector('svg')!.cloneNode(true);
  const ids = ['consult-menu', 'mobile-menu'];
  const setOpen = (id: string, open: boolean) => {
    const button = toggle(id);
    get(id).hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    const icon = button.querySelector('svg')!;
    if (id === 'mobile-menu') icon.replaceWith(open ? mobileIcon.content.cloneNode(true) : originalIcon.cloneNode(true));
    else icon.classList.toggle('rotate-180', open);
  };
  for (const id of ids) {
    const button = toggle(id);
    const panel = get(id);
    button.addEventListener('click', () => {
      const open = panel.hidden;
      ids.forEach(key => setOpen(key, key === id && open));
    });
    panel.addEventListener('click', event => {
      if ((event.target as Element).closest('a,button')) setOpen(id, false);
    });
    for (const event of ['pointerdown', 'focusin']) {
      document.addEventListener(event, e => {
        if (!panel.hidden && !button.parentElement!.contains(e.target as Node)) setOpen(id, false);
      });
    }
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !panel.hidden) {
        setOpen(id, false);
        button.focus();
      }
    });
  }
}

function initPortfolio() {
  const portfolio = get('portfolio');
  const filters = portfolio.querySelectorAll<HTMLButtonElement>('[data-project-filter]');
  const projects = portfolio.querySelectorAll<HTMLElement>('[data-project-category]');
  const active = 'border-forest bg-forest text-white'.split(' ');
  const idle = 'border-line bg-paper text-ink hover:border-forest hover:text-forest'.split(' ');
  for (const button of filters) button.addEventListener('click', () => {
    const filter = button.dataset.projectFilter;
    for (const option of filters) {
      option.setAttribute('aria-pressed', String(option === button));
      option.classList.remove(...active, ...idle);
      option.classList.add(...(option === button ? active : idle));
    }
    let shown = 0;
    for (const project of projects) {
      project.hidden = filter !== 'all' && filter !== project.dataset.projectCategory;
      if (!project.hidden) shown++;
    }
    portfolio.querySelector('[role="status"]')!.textContent = `نمایش ${toFa(shown)} پروژه منتخب`;
  });
}

function initEstimator() {
  const input = get<HTMLInputElement>('est-meters');
  const tape = input.parentElement!;
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-meter-step]');
  const selected = (name: string) => document.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value;
  const update = (value = input.valueAsNumber) => {
    const meters = clampMeters(value);
    const { low, high } = estimate(meters);
    const metersText = `${toFa(meters)} ${ESTIMATOR.metersUnit}`;
    input.value = String(meters);
    input.setAttribute('aria-valuetext', metersText);
    tape.style.setProperty('--f', String((meters - METERS.min) / (METERS.max - METERS.min)));
    get('est-meters-val').textContent = metersText;
    get('est-amount').textContent = `${toFa(low)} تا ${toFa(high)}`;
    get('est-formula').textContent = `${metersText} × ${RATE_RANGE_TEXT}`;
    get<HTMLAnchorElement>('est-wa-link').href = estimateWhatsAppUrl(meters,
      (MATERIALS.find(x => x.value === selected('est-material')) ?? MATERIALS[0]).label,
      (TIERS.find(x => x.value === selected('est-tier')) ?? TIERS[0]).label);
    for (const button of buttons) {
      button.disabled = Number(button.dataset.meterStep) < 0 ? meters === METERS.min : meters === METERS.max;
    }
  };
  input.addEventListener('input', () => update());
  for (const radio of document.querySelectorAll('input[name="est-material"],input[name="est-tier"]')) radio.addEventListener('change', () => update());
  for (const button of buttons) button.addEventListener('click', () => update(input.valueAsNumber + Number(button.dataset.meterStep)));
  const keySteps = new Map([['ArrowLeft', 1], ['ArrowUp', 1], ['ArrowRight', -1], ['ArrowDown', -1], ['PageUp', 5], ['PageDown', -5]]);
  input.addEventListener('keydown', event => {
    const step = keySteps.get(event.key);
    if (event.key === 'Home' || event.key === 'End' || step !== undefined) {
      event.preventDefault();
      update(event.key === 'Home' ? METERS.min : event.key === 'End' ? METERS.max : input.valueAsNumber + step!);
    }
  });
  const move = (event: PointerEvent) => {
    const { right, width } = input.getBoundingClientRect();
    const thumb = parseFloat(getComputedStyle(input).getPropertyValue('--thumb')) * parseFloat(getComputedStyle(document.documentElement).fontSize);
    const fraction = (right - event.clientX - thumb / 2) / Math.max(1, width - thumb);
    update(Math.round(METERS.min + fraction * (METERS.max - METERS.min)));
  };
  input.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    input.focus({ preventScroll: true });
    input.setPointerCapture(event.pointerId);
    move(event);
  });
  input.addEventListener('pointermove', event => { if (input.hasPointerCapture(event.pointerId)) move(event); });
  update();
}

function initContact() {
  const form = get<HTMLFormElement>('home-contact-form');
  const name = get<HTMLInputElement>('home-name');
  const phone = get<HTMLInputElement>('home-phone');
  const project = get<HTMLSelectElement>('home-project');
  const channel = get<HTMLSelectElement>('home-channel');
  const message = get<HTMLTextAreaElement>('home-message');
  const bot = form.querySelector<HTMLInputElement>('[name="botcheck"]')!;
  const button = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
  const status = get('home-contact-status');
  const statusTemplate = get<HTMLTemplateElement>('home-contact-status-template');
  const errorTemplate = get<HTMLTemplateElement>('home-contact-error-template');
  const fallbackTemplate = get<HTMLTemplateElement>('home-contact-fallback-template');
  let submissionId = '';
  let submitting = false;
  const fields = () => ({ name: name.value.trim(), phone: toLatinDigits(phone.value).trim(), projectType: project.selectedOptions[0]?.text.trim() ?? '', preferredChannel: channel.selectedOptions[0]?.text.trim() ?? '', message: message.value.trim() });
  const showStatus = ({ type, message }: FormStatus) => {
    const row = statusTemplate.content.querySelector(`[data-status-type="${type}"]`)!.cloneNode(true) as HTMLElement;
    row.querySelector('span')!.textContent = message;
    status.replaceChildren(row);
  };
  const refreshFallback = () => {
    const link = get<HTMLAnchorElement>('home-contact-wa');
    if (link) link.href = buildWhatsAppUrl(fields());
  };
  const setProblem = (field: HTMLInputElement, problem?: FieldProblem) => {
    const id = `${field.id}-error`;
    get(id)?.remove();
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
    if (!problem) return;
    const error = errorTemplate.content.firstElementChild!.cloneNode(true) as HTMLElement;
    error.id = id;
    error.textContent = CONTACT.form.errors[problem];
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', id);
    field.after(error);
  };
  phone.addEventListener('blur', () => { phone.value = toLatinDigits(phone.value); refreshFallback(); });
  form.addEventListener('input', refreshFallback);
  form.addEventListener('change', refreshFallback);
  for (const plan of document.querySelectorAll<HTMLElement>('[data-project-type]')) plan.addEventListener('click', () => {
    project.value = plan.dataset.projectType!;
    refreshFallback();
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting) return;
    const payload = fields();
    phone.value = payload.phone;
    const problems = validateContact(payload);
    setProblem(name, problems.name);
    setProblem(phone, problems.phone);
    if (problems.name || problems.phone) { (problems.name ? name : phone).focus(); return; }
    submissionId ||= newSubmissionId();
    get('home-contact-fallback')?.remove();
    submitting = button.disabled = true;
    const label = button.lastChild!;
    label.textContent = CONTACT.form.submitting;
    showStatus({ type: 'pending', message: MESSAGES.pending });
    let outcome = NETWORK_FAILURE;
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ...payload, email: '', botcheck: bot.checked ? 'on' : '', source: 'home', submissionId }),
      });
      let data: unknown = null;
      try { data = JSON.parse(await response.text()); } catch { /* Unconfirmed response. */ }
      outcome = interpretResponse(response.ok, data);
    } catch { /* A failed connection keeps the retry ID and enables the fallback. */ }
    showStatus(outcome.status);
    if (outcome.fallback) {
      status.after(fallbackTemplate.content.cloneNode(true));
      refreshFallback();
    }
    if (outcome.reset) { form.reset(); submissionId = ''; }
    submitting = button.disabled = false;
    label.textContent = CONTACT.form.submit;
  });
  form.noValidate = true;
}

initHeader();
initPortfolio();
initEstimator();
initContact();
if (!/(^|\.)denjeno\.com$/i.test(location.hostname)) {
  for (const link of document.querySelectorAll<HTMLAnchorElement>(`a[href^="${SITE_URL}"]`)) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
}
