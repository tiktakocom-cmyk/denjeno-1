import { useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ADDRESS,
  CHANNELS,
  FORM_ENDPOINT,
  GOOGLE_RATING,
  HOURS_SENTENCE,
  HOURS_SHORT,
  MAP_URL,
  PHONE,
} from "../content/contact";
import { CONTACT, PROJECT_TYPES, QUESTIONS, REPLY_CHANNELS, type ProjectTypeValue } from "../content/site";
import {
  MESSAGES,
  NETWORK_FAILURE,
  buildWhatsAppUrl,
  interpretResponse,
  newSubmissionId,
  validateContact,
  type ContactFields,
  type FieldProblem,
  type FormStatus,
  type Outcome,
} from "../lib/contactForm";
import { toFa, toLatinDigits } from "../lib/format";
import { useHydrated } from "../lib/hooks";
import { cn } from "../utils/cn";
import { ArrowLeft, Bale, Check, Mail, MapPin, Phone, Send, Telegram, WhatsApp } from "./Icons";
import { SiteLink } from "./ui";

type ContactProps = {
  projectType: ProjectTypeValue;
  onProjectTypeChange: (value: ProjectTypeValue) => void;
};

const STATUS_STYLES: Record<FormStatus["type"], string> = {
  pending: "border-line bg-linen text-ink",
  success: "border-forest/40 bg-[#eef4f0] text-forest",
  warning: "border-[#b45309]/50 bg-[#fdf4e3] text-[#7a3d06]",
  error: "border-[#b3261e]/50 bg-[#fcefee] text-[#8f1d17]",
};

function Way({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-4 bg-paper p-5">
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-full bg-linen font-display text-xl leading-none text-brass-deep"
      >
        {toFa(index)}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="leading-9 font-bold text-ink">{title}</h3>
        {children}
      </div>
    </li>
  );
}

export function Contact({ projectType, onProjectTypeChange }: ContactProps) {
  const form = CONTACT.form;
  const hydrated = useHydrated();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [channel, setChannel] = useState<string>(REPLY_CHANNELS[0].value);
  const [message, setMessage] = useState("");
  const [bot, setBot] = useState(false);
  const [problems, setProblems] = useState<{ name?: FieldProblem; phone?: FieldProblem }>({});
  const [status, setStatus] = useState<FormStatus | null>(null);
  const [fallback, setFallback] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submissionId = useRef("");
  const nameInput = useRef<HTMLInputElement>(null);
  const phoneInput = useRef<HTMLInputElement>(null);

  const fields: ContactFields = {
    name: name.trim(),
    phone: toLatinDigits(phone).trim(),
    projectType: PROJECT_TYPES.find((option) => option.value === projectType)?.label ?? "",
    preferredChannel: REPLY_CHANNELS.find((option) => option.value === channel)?.label ?? "",
    message: message.trim(),
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setPhone(fields.phone);
    const found = validateContact(fields);
    setProblems(found);
    if (found.name) return nameInput.current?.focus();
    if (found.phone) return phoneInput.current?.focus();

    if (!submissionId.current) submissionId.current = newSubmissionId();
    setFallback(false);
    setSubmitting(true);
    setStatus({ type: "pending", message: MESSAGES.pending });

    let outcome: Outcome;
    try {
      // text/plain keeps this a "simple" request (no CORS preflight), as on the live site.
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          name: fields.name,
          phone: fields.phone,
          email: "",
          projectType: fields.projectType,
          preferredChannel: fields.preferredChannel,
          message: fields.message,
          botcheck: bot ? "on" : "",
          source: "home",
          submissionId: submissionId.current,
        }),
      });
      let data: unknown = null;
      let parsed = true;
      try {
        data = JSON.parse(await response.text());
      } catch {
        parsed = false;
      }
      outcome = interpretResponse(parsed && response.ok, data);
    } catch {
      outcome = NETWORK_FAILURE;
    }

    setStatus(outcome.status);
    setFallback(outcome.fallback);
    if (outcome.reset) {
      setName("");
      setPhone("");
      setMessage("");
      setChannel(REPLY_CHANNELS[0].value);
      setBot(false);
      onProjectTypeChange(PROJECT_TYPES[0].value);
      submissionId.current = "";
    }
    setSubmitting(false);
  }

  const messengers = [
    { href: CHANNELS.whatsapp, label: CONTACT.channelLabels.whatsapp, icon: <WhatsApp className="size-5" /> },
    { href: CHANNELS.telegram, label: CONTACT.channelLabels.telegram, icon: <Telegram className="size-5" /> },
    { href: CHANNELS.bale, label: CONTACT.channelLabels.bale, icon: <Bale className="size-5" /> },
    { href: CHANNELS.email, label: CONTACT.channelLabels.email, icon: <Mail className="size-5 text-forest" /> },
  ];

  return (
    <section id={QUESTIONS.contact.id} aria-labelledby="contact-title" className="bg-linen py-14 md:py-20">
      <div className="shell grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
        <div>
          <p className="eyebrow">{CONTACT.eyebrow}</p>
          <h2 id="contact-title" className="h-section mt-3">
            {QUESTIONS.contact.text}
          </h2>
          <p className="answer mt-4">
            {CONTACT.answerLead}{" "}
            <a
              href={PHONE.href}
              className="font-bold whitespace-nowrap text-forest underline decoration-brass-line underline-offset-[0.375rem] hover:decoration-forest"
            >
              <bdi dir="ltr">{PHONE.display}</bdi>
            </a>
            {CONTACT.answerRest} {HOURS_SENTENCE}
          </p>

          <ol className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-line bg-line">
            <Way index={1} title={CONTACT.ways.call}>
              <a
                href={PHONE.href}
                className="mt-1 inline-flex min-h-11 items-center gap-2.5 text-2xl font-extrabold text-forest tabular-nums hover:text-forest-deep"
              >
                <Phone className="size-5 shrink-0" />
                <bdi dir="ltr">{PHONE.display}</bdi>
              </a>
              <p className="text-sm leading-6 text-ink-soft">{HOURS_SHORT}</p>
            </Way>
            <Way index={2} title={CONTACT.ways.messengers}>
              <ul className="mt-2 flex flex-wrap gap-2">
                {messengers.map((item) => (
                  <li key={item.label}>
                    <SiteLink
                      href={item.href}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-semibold text-ink transition-colors hover:border-forest hover:text-forest"
                    >
                      {item.icon}
                      {item.label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </Way>
            <Way index={3} title={CONTACT.ways.form}>
              <p className="text-sm leading-6 text-ink-soft">{CONTACT.ways.formHint}</p>
              <a href="#home-contact-form" className="link-arrow mt-2 min-h-11 lg:hidden">
                {CONTACT.ways.formLink}
                <ArrowLeft className="size-4 -rotate-90" />
              </a>
            </Way>
          </ol>

        </div>

        <div className="grid gap-7 self-start">
          <div className="rounded-3xl border border-line bg-paper p-5 sm:p-6 md:p-8">
          <p className="eyebrow">{form.eyebrow}</p>
          <h3 className="mt-3 text-xl leading-8 font-bold text-ink md:text-2xl md:leading-9">{form.heading}</h3>

          {/* Without JavaScript the form still posts to the same endpoint, with native validation. */}
          <form
            id="home-contact-form"
            action={FORM_ENDPOINT}
            method="post"
            className="mt-6 grid gap-5"
            onSubmit={onSubmit}
            noValidate={hydrated}
          >
            <input type="hidden" name="source" value="home" />
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="home-name" className="field-label">
                  {form.name}
                </label>
                <input
                  ref={nameInput}
                  id="home-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder={form.namePlaceholder}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-invalid={problems.name ? true : undefined}
                  aria-describedby={problems.name ? "home-name-error" : undefined}
                  className="field"
                />
                {problems.name ? (
                  <p id="home-name-error" className="mt-1.5 text-sm leading-6 text-[#8f1d17]">
                    {form.errors[problems.name]}
                  </p>
                ) : null}
              </div>
              <div>
                <label htmlFor="home-phone" className="field-label">
                  {form.phone}
                </label>
                <input
                  ref={phoneInput}
                  id="home-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  dir="ltr"
                  required
                  placeholder={form.phonePlaceholder}
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  onBlur={() => setPhone((value) => toLatinDigits(value))}
                  aria-invalid={problems.phone ? true : undefined}
                  aria-describedby={problems.phone ? "home-phone-error" : undefined}
                  className="field text-end placeholder:text-end"
                />
                {problems.phone ? (
                  <p id="home-phone-error" className="mt-1.5 text-sm leading-6 text-[#8f1d17]">
                    {form.errors[problems.phone]}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="home-project" className="field-label">
                  {form.projectType}
                </label>
                <select
                  id="home-project"
                  name="projectType"
                  value={projectType}
                  onChange={(event) => onProjectTypeChange(event.target.value as ProjectTypeValue)}
                  className="field"
                >
                  {PROJECT_TYPES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="home-channel" className="field-label">
                  {form.channel}
                </label>
                <select
                  id="home-channel"
                  name="preferredChannel"
                  value={channel}
                  onChange={(event) => setChannel(event.target.value)}
                  className="field"
                >
                  {REPLY_CHANNELS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="home-message" className="field-label">
                {form.message}
              </label>
              <textarea
                id="home-message"
                name="message"
                rows={3}
                placeholder={form.messagePlaceholder}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="field"
              />
            </div>

            {/* Honeypot: people never see or reach it; bots that tick it are discarded server-side. */}
            <input
              type="checkbox"
              name="botcheck"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              checked={bot}
              onChange={(event) => setBot(event.target.checked)}
              className="absolute -start-[9999px] size-px opacity-0"
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button type="submit" disabled={submitting} className="btn btn-primary px-6">
                <Send className="size-[1.125rem] -scale-x-100" />
                {submitting ? form.submitting : form.submit}
              </button>
              <p className="text-sm leading-6 text-ink-soft">{form.note}</p>
            </div>

            <div id="home-contact-status" role="status">
              {status ? (
                <p
                  className={cn(
                    "flex items-start gap-2.5 rounded-xl border px-4 py-3 text-[0.9375rem] leading-7",
                    STATUS_STYLES[status.type],
                  )}
                >
                  {status.type === "success" ? <Check className="mt-1 size-5 shrink-0" /> : null}
                  <span>{status.message}</span>
                </p>
              ) : null}
            </div>

            {fallback ? (
              <div id="home-contact-fallback" className="rounded-xl border border-line bg-linen p-4">
                <p className="text-[0.9375rem] leading-7 text-ink">{form.fallbackText}</p>
                <SiteLink id="home-contact-wa" href={buildWhatsAppUrl(fields)} className="btn btn-primary mt-3">
                  <WhatsApp className="size-5" />
                  {form.fallbackCta}
                </SiteLink>
                <p className="mt-3 text-sm leading-6 text-ink-soft">{form.fallbackCall}</p>
              </div>
            ) : null}
          </form>
          </div>

          <div className="flex gap-3.5 px-1">
            <MapPin className="mt-1 size-5 shrink-0 text-brass-deep" />
            <div className="text-[0.9375rem] leading-7">
              <p className="font-bold text-ink">{CONTACT.addressTitle}</p>
              <p className="text-ink-soft">{ADDRESS.office}</p>
              <p className="text-ink-soft">{ADDRESS.workshop}</p>
              <SiteLink href={MAP_URL} className="link-arrow mt-1 min-h-11">
                {CONTACT.map}
                <ArrowLeft className="size-4" />
              </SiteLink>
              <p className="mt-1 text-sm leading-6 text-ink-soft">{GOOGLE_RATING}.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
