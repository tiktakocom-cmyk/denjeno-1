/* دنج نو — اسکریپت مشترک صفحات سایت
   شامل: منوی کشویی «مشاوره رایگان»، فیلتر نمونه‌کارها، فیلتر و جست‌وجوی مجله و فرم‌های تماس */
(function () {
  'use strict';

  var persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function toFa(num) {
    return String(num).replace(/\d/g, function (d) { return persianDigits[Number(d)]; });
  }

  /* تبدیل ارقام فارسی و عربی به لاتین، برای شماره تلفن و مقایسه متنی */
  function toLatinDigits(value) {
    return String(value == null ? '' : value)
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x06F0 + 48); })
      .replace(/[\u0660-\u0669]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 0x0660 + 48); });
  }

  /* نرمال‌سازی متن فارسی برای جست‌وجو: یکسان‌سازی ی و ک، حذف نیم‌فاصله، اعراب و
     کاراکترهای کنترلی، تبدیل ارقام به لاتین و فشرده‌سازی فاصله‌ها */
  function normalizeFa(value) {
    return toLatinDigits(value)
      .replace(/[\u064A\u0649]/g, '\u06CC')
      .replace(/\u0643/g, '\u06A9')
      .replace(/[\u0629\u06C0]/g, '\u0647')
      .replace(/[\u064B-\u0652\u0670]/g, '')
      .replace(/[\u200B-\u200F\u202A-\u202E\uFEFF]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  /* ---------- تثبیت مقصد لینک‌های لنگری پس از بارگذاری ---------- */
  (function () {
    function alignHashTarget() {
      if (!window.location.hash) return;
      var id;
      try {
        id = decodeURIComponent(window.location.hash.slice(1));
      } catch (e) {
        id = window.location.hash.slice(1);
      }
      var target = document.getElementById(id);
      if (target) target.scrollIntoView({ block: 'start', behavior: 'auto' });
    }

    window.addEventListener('hashchange', alignHashTarget);
    window.addEventListener('load', function () {
      window.requestAnimationFrame(alignHashTarget);
      window.setTimeout(alignHashTarget, 150);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(alignHashTarget);
    }
  })();

  /* ---------- منوی کشویی مشاوره رایگان ---------- */
  (function () {
    var btn = document.getElementById('consult-dropdown-btn');
    var menu = document.getElementById('consult-dropdown-menu');
    var wrap = document.getElementById('consult-dropdown');
    var closeBtn = document.getElementById('consult-dropdown-close');
    if (!btn || !menu || !wrap || wrap.getAttribute('data-consult-init') === '1') return;
    wrap.setAttribute('data-consult-init', '1');

    var openScrollY = 0;

    function isOpen() {
      return btn.getAttribute('aria-expanded') === 'true' || !menu.hasAttribute('hidden');
    }

    function isInsideWrap(e) {
      if (e && typeof e.composedPath === 'function') {
        var path = e.composedPath();
        if (path && path.indexOf(wrap) !== -1) return true;
      }
      var target = e && e.target;
      return !!(target && wrap.contains(target));
    }

    function closeMenu(returnFocus) {
      menu.setAttribute('hidden', '');
      menu.hidden = true;
      menu.classList.add('hidden');
      menu.style.display = 'none';
      btn.setAttribute('aria-expanded', 'false');
      if (returnFocus && typeof btn.focus === 'function') btn.focus();
    }

    function openMenu() {
      var openDetails = document.querySelectorAll('header details[open]');
      for (var d = 0; d < openDetails.length; d++) {
        openDetails[d].removeAttribute('open');
      }
      menu.removeAttribute('hidden');
      menu.hidden = false;
      menu.classList.remove('hidden');
      menu.style.display = 'flex';
      btn.setAttribute('aria-expanded', 'true');
      openScrollY = window.scrollY || window.pageYOffset || 0;
    }

    // همگام‌سازی اولیه وضعیت بسته
    closeMenu(false);

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (isOpen()) closeMenu(false);
      else openMenu();
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        closeMenu(true);
      });
    }

    menu.addEventListener('click', function (e) {
      var target = e.target;
      if (target && typeof target.closest === 'function' && target.closest('a[href]')) {
        window.setTimeout(function () { closeMenu(false); }, 0);
      }
    });

    function handleOutside(e) {
      if (!isOpen()) return;
      if (!isInsideWrap(e)) closeMenu(false);
    }

    // استفاده از فاز capture + pointerdown/touchstart برای عملکرد قطعی در iOS Safari و عناصر دارای stopPropagation
    document.addEventListener('pointerdown', handleOutside, true);
    document.addEventListener('touchstart', handleOutside, { capture: true, passive: true });
    document.addEventListener('click', handleOutside, true);

    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) && isOpen()) {
        closeMenu(true);
      }
    });

    document.addEventListener('focusin', function (e) {
      if (isOpen() && !isInsideWrap(e)) closeMenu(false);
    });

    window.addEventListener('scroll', function () {
      if (!isOpen()) return;
      var y = window.scrollY || window.pageYOffset || 0;
      if (Math.abs(y - openScrollY) > 24) closeMenu(false);
    }, { passive: true });

    window.addEventListener('resize', function () { if (isOpen()) closeMenu(false); });
    window.addEventListener('hashchange', function () { closeMenu(false); });
    window.addEventListener('pageshow', function () { closeMenu(false); });
    window.addEventListener('blur', function () { if (isOpen()) closeMenu(false); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) closeMenu(false);
    });
  })();

  /* ---------- فیلتر نمونه‌کارها (صفحه اصلی و نمونه‌کارها) ---------- */
  (function () {
    var tabs = document.querySelectorAll('.portfolio-tab');
    var items = document.querySelectorAll('.portfolio-item');
    if (!tabs.length || !items.length) return;

    var countEl = document.getElementById('portfolio-count');

    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        var filter = this.getAttribute('data-filter');
        var restClass = ['bg-light-surface-container-low', 'border', 'border-light-outline-variant', 'text-light-on-surface-variant'];
        var restClassLowest = ['bg-light-surface-container-lowest', 'border', 'border-light-outline-variant', 'text-light-on-surface-variant'];

        for (var j = 0; j < tabs.length; j++) {
          tabs[j].setAttribute('aria-pressed', 'false');
          tabs[j].classList.remove('bg-light-primary', 'text-light-on-primary');
          tabs[j].classList.add.apply(tabs[j].classList, restClass);
          if (tabs[j] !== this) tabs[j].classList.add('bg-light-surface-container-lowest');
        }
        this.setAttribute('aria-pressed', 'true');
        this.classList.add('bg-light-primary', 'text-light-on-primary');
        this.classList.remove.apply(this.classList, restClass.concat(restClassLowest));

        var visibleCount = 0;
        for (var k = 0; k < items.length; k++) {
          var cat = items[k].getAttribute('data-category');
          if (filter === 'all' || cat === filter || (cat && cat.indexOf(filter) !== -1)) {
            items[k].removeAttribute('hidden');
            visibleCount++;
          } else {
            items[k].setAttribute('hidden', '');
          }
        }
        if (countEl) countEl.textContent = 'نمایش ' + toFa(visibleCount) + ' پروژه منتخب';
      });
    }
  })();

  /* ---------- منوی دسته‌بندی موبایل مجله ---------- */
  (function () {
    var menu = document.getElementById('magazine-mobile-menu');
    if (!menu) return;
    var closeBtn = document.getElementById('magazine-mobile-menu-close');
    var summary = menu.querySelector('summary');

    function closeMenu(returnFocus) {
      menu.open = false;
      if (returnFocus && summary) summary.focus();
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', function () { closeMenu(true); });
    }

    menu.addEventListener('toggle', function () {
      if (menu.open && closeBtn) closeBtn.focus();
    });

    menu.addEventListener('click', function (event) {
      var action = event.target && event.target.closest ? event.target.closest('a[href], button.topic-chip') : null;
      if (action) window.setTimeout(function () { closeMenu(false); }, 0);
    });

    document.addEventListener('keydown', function (event) {
      if ((event.key === 'Escape' || event.key === 'Esc' || event.keyCode === 27) && menu.open) {
        closeMenu(true);
      }
    });
  })();

  /* ---------- فیلتر، برچسب موضوعی و جست‌وجوی مجله ---------- */
  (function () {
    var tabs = document.querySelectorAll('.journal-tab');
    var cards = document.querySelectorAll('.journal-card');
    var topicChips = document.querySelectorAll('.topic-chip');
    var searchTerms = document.querySelectorAll('.hot-tag[data-search-term]');
    if (!tabs.length || !cards.length) return;

    var countEl = document.getElementById('journal-count');
    var emptyEl = document.getElementById('journal-empty');
    var resetBtn = document.getElementById('journal-reset-btn');
    var searchForm = document.getElementById('journal-search-form');
    var searchInput = document.getElementById('journal-search-input');
    var activeFilter = 'all';

    /* متن هر کارت یک بار نرمال می‌شود تا در هر تایپ دوباره پردازش نشود */
    var cardText = [];
    for (var c = 0; c < cards.length; c++) {
      cardText[c] = normalizeFa((cards[c].getAttribute('data-search') || '') + ' ' + cards[c].textContent);
    }

    function applyFilters() {
      var q = searchInput ? normalizeFa(searchInput.value) : '';
      var visible = 0;

      for (var i = 0; i < cards.length; i++) {
        var cat = cards[i].getAttribute('data-category');
        var text = cardText[i];
        var matchesCat = activeFilter === 'all' || cat === activeFilter ||
          cards[i].getAttribute('data-topic-group') === activeFilter;
        var matchesQuery = !q || text.indexOf(q) !== -1;

        if (matchesCat && matchesQuery) {
          cards[i].removeAttribute('hidden');
          visible++;
        } else {
          cards[i].setAttribute('hidden', '');
        }
      }

      if (countEl) countEl.textContent = toFa(visible) + ' مقاله';
      if (emptyEl) {
        if (visible === 0) emptyEl.removeAttribute('hidden');
        else emptyEl.setAttribute('hidden', '');
      }
    }

    function setActiveTab(filter) {
      activeFilter = filter;
      for (var j = 0; j < tabs.length; j++) {
        if (tabs[j].getAttribute('data-filter') === filter) {
          tabs[j].setAttribute('aria-pressed', 'true');
          tabs[j].classList.add('bg-light-primary', 'text-light-on-primary');
          tabs[j].classList.remove('bg-light-surface-container-low', 'border', 'border-light-outline-variant', 'text-light-on-surface-variant');
        } else {
          tabs[j].setAttribute('aria-pressed', 'false');
          tabs[j].classList.remove('bg-light-primary', 'text-light-on-primary');
          tabs[j].classList.add('bg-light-surface-container-low', 'border', 'border-light-outline-variant', 'text-light-on-surface-variant');
        }
      }
      applyFilters();
    }

    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        setActiveTab(this.getAttribute('data-filter'));
      });
    }

    for (var t = 0; t < topicChips.length; t++) {
      topicChips[t].addEventListener('click', function () {
        setActiveTab(this.getAttribute('data-topic'));
        var grid = document.getElementById('articles-grid');
        if (grid) grid.scrollIntoView({ behavior: 'smooth' });
      });
    }

    for (var h = 0; h < searchTerms.length; h++) {
      searchTerms[h].addEventListener('click', function () {
        if (searchInput) searchInput.value = this.getAttribute('data-search-term');
        setActiveTab('all');
      });
    }

    if (searchForm) {
      searchForm.addEventListener('submit', function (e) {
        e.preventDefault();
        applyFilters();
        var grid = document.getElementById('articles-grid');
        if (grid) grid.scrollIntoView({ behavior: 'smooth' });
      });
    }
    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (searchInput) searchInput.value = '';
        setActiveTab('all');
      });
    }

    // Keep the initial count and card visibility in sync on first page load.
    applyFilters();
  })();

  /* ---------- فرم‌های تماس (Apps Script با جایگزین واتساپ) ---------- */
  (function () {
    var forms = [
      { form: 'home-contact-form', status: 'home-contact-status', fallback: 'home-contact-fallback', wa: 'home-contact-wa' },
      { form: 'contact-form', status: 'contact-form-status', fallback: 'contact-fallback', wa: 'contact-wa' }
    ];
    var WA_NUMBER = '989224011362';

    forms.forEach(function (cfg) {
      var form = document.getElementById(cfg.form);
      var status = document.getElementById(cfg.status);
      if (!form || !status) return;

      var fallback = document.getElementById(cfg.fallback);
      var waLink = document.getElementById(cfg.wa);
      var icon = status.querySelector('.material-symbols-outlined');
      var textEl = status.querySelector('p');
      var submitBtn = form.querySelector('button[type="submit"]');
      var submitLabel = submitBtn && submitBtn.querySelector('.font-label');
      var originalLabel = submitLabel ? submitLabel.textContent : '';
      var isSubmitting = false;
      var successText = textEl ? textEl.textContent.trim() : '';
      var phoneField = form.querySelector('[name="phone"]');
      var submissionId = '';

      function getSubmissionId() {
        if (!submissionId) {
          submissionId = window.crypto && typeof window.crypto.randomUUID === 'function'
            ? window.crypto.randomUUID()
            : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
        }
        return submissionId;
      }

      /* ارقام فارسی و عربی شماره تلفن با کیبورد فارسی رایج‌اند و اگر خام ذخیره
         شوند، در ایمیل و لینک واتساپ قابل تماس و کپی نیستند */
      if (phoneField) {
        phoneField.addEventListener('blur', function () {
          var fixed = toLatinDigits(phoneField.value);
          if (fixed !== phoneField.value) phoneField.value = fixed;
        });
      }

      function fieldValue(name) {
        var el = form.querySelector('[name="' + name + '"]');
        if (!el) return '';
        if (el.tagName === 'SELECT') {
          var opt = el.options[el.selectedIndex];
          return opt && opt.value ? opt.textContent.trim() : '';
        }
        return el.value ? el.value.trim() : '';
      }

      function buildWhatsAppUrl() {
        var lines = ['سلام، از سایت دنج نو پیام می‌دهم.'];
        var name = fieldValue('name');
        var phone = fieldValue('phone');
        var email = fieldValue('email');
        var project = fieldValue('projectType');
        var message = fieldValue('message');
        var channel = fieldValue('preferredChannel');
        if (name) lines.push('نام: ' + name);
        if (phone) lines.push('تلفن: ' + phone);
        if (email) lines.push('ایمیل: ' + email);
        if (project) lines.push('نوع پروژه: ' + project);
        if (message) lines.push('توضیحات: ' + message);
        if (channel) lines.push('روش تماس ترجیحی: ' + channel);
        return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n'));
      }

      function showStatus(type, message) {
        if (icon) {
          icon.textContent = type === 'error' ? 'error' : (type === 'pending' ? 'hourglass_empty' : (type === 'warning' ? 'warning' : 'check_circle'));
          icon.style.color = type === 'error' ? '#b91c1c' : (type === 'warning' ? '#b45309' : '');
        }
        if (textEl) textEl.textContent = message;
        status.style.borderColor = type === 'error' ? '#b91c1c' : (type === 'warning' ? '#b45309' : '');
        status.removeAttribute('hidden');
      }

      function showFallback(show) {
        if (!fallback) return;
        if (show) {
          if (waLink) waLink.setAttribute('href', buildWhatsAppUrl());
          fallback.removeAttribute('hidden');
        } else if (!fallback.hasAttribute('hidden')) {
          fallback.setAttribute('hidden', '');
        }
      }

      function readPayload() {
        var bot = form.querySelector('[name="botcheck"]');
        var source = form.querySelector('[name="source"]');
        return {
          name: fieldValue('name'),
          phone: fieldValue('phone'),
          email: fieldValue('email'),
          projectType: fieldValue('projectType'),
          preferredChannel: fieldValue('preferredChannel'),
          message: fieldValue('message'),
          botcheck: bot && bot.checked ? 'on' : '',
          source: source ? source.value : '',
          submissionId: getSubmissionId()
        };
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();

        if (isSubmitting) return;

        if (phoneField) phoneField.value = toLatinDigits(phoneField.value);

        var action = form.getAttribute('action') || '';
        if (!action || action.indexOf('YOUR_APPS_SCRIPT_URL') !== -1) {
          showStatus('error', 'فرم تماس هنوز فعال نشده است. لطفاً از طریق واتساپ یا تلفن با ما در تماس باشید.');
          showFallback(true);
          return;
        }

        showFallback(false);
        isSubmitting = true;
        if (submitBtn) submitBtn.disabled = true;
        if (submitLabel) submitLabel.textContent = 'در حال ارسال…';
        showStatus('pending', 'در حال ارسال درخواست، لطفاً چند لحظه صبر کنید.');

        /* text/plain عمداً انتخاب شده تا درخواست از نوع ساده باشد و preflight
           نداشته باشد. موفقیت فقط با پاسخ JSON معتبر و success:true تأیید می‌شود. */
        fetch(action, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(readPayload())
        }).then(function (res) {
          return res.text().then(function (raw) {
            var data = null;
            try {
              data = JSON.parse(raw);
            } catch (parseError) {
              return { ok: false, data: null };
            }
            return { ok: res.ok, data: data };
          }).catch(function () {
            return { ok: false, data: null };
          });
        }).then(function (r) {
          var data = r.data;
          if (r.ok && data && typeof data === 'object' && data.success === true) {
            if (data.duplicate === true && data.stored === false) {
              showStatus('success', 'این درخواست قبلاً در دنج نو ثبت شده است؛ نیازی به ارسال دوباره نیست.');
              showFallback(false);
              form.reset();
              submissionId = '';
              return;
            }
            if (data.stored === true && data.notified === true) {
              showStatus('success', successText);
              showFallback(false);
              form.reset();
              submissionId = '';
              return;
            }
            if (data.stored === true) {
              // The row exists, but an email was not confirmed. Keep the attempt
              // ID so a retry is deduplicated instead of creating another row.
              showStatus('warning', 'درخواست شما ثبت شد، اما تأیید ارسال اطلاع‌رسانی دریافت نشد. لطفاً برای اطمینان از دریافت، پیام را در واتساپ هم بفرستید.');
              showFallback(true);
              return;
            }
          }
          showStatus('error', 'ارسال درخواست با مشکل مواجه شد یا ثبت آن تأیید نشد. لطفاً دوباره تلاش کنید یا از دکمه واتساپ استفاده کنید.');
          showFallback(true);
        }).catch(function () {
          showStatus('error', 'ارسال درخواست با مشکل مواجه شد. لطفاً اتصال اینترنت را بررسی کنید یا از دکمه واتساپ استفاده کنید.');
          showFallback(true);
        }).finally(function () {
          isSubmitting = false;
          if (submitBtn) submitBtn.disabled = false;
          if (submitLabel) submitLabel.textContent = originalLabel;
        });
      });
    });
  })();

  /* ---------- انتخاب خودکار نوع پروژه از کارت‌های مسیر همکاری ---------- */
  (function () {
    var planButtons = document.querySelectorAll('[data-plan]');
    var projectSelect = document.getElementById('home-project');
    if (!planButtons.length || !projectSelect) return;

    for (var i = 0; i < planButtons.length; i++) {
      planButtons[i].addEventListener('click', function () {
        var plan = this.getAttribute('data-plan');
        if (plan === 'همکاری طراحان') {
          projectSelect.value = 'architect';
        } else if (plan === 'طراحی و اجرا') {
          projectSelect.value = 'kitchen';
        }
      });
    }
  })();

  /* ---------- برآوردگر آنلاین متراژ و هزینه کابینت ---------- */
  (function () {
    var estMat = document.getElementById('est-material');
    var estMeters = document.getElementById('est-meters');
    var estTier = document.getElementById('est-tier');
    var estMetersVal = document.getElementById('est-meters-val');
    var estResult = document.getElementById('est-result');
    var estAmount = document.getElementById('est-amount');
    var estWaLink = document.getElementById('est-wa-link');
    if (!estMat || !estMeters || !estTier || !estResult) return;

    function updateEstimator() {
      // Material and hardware selections describe the inquiry; no itemized rates are published.
      var m = Number(estMeters.value || 8);
      var low = m * Number(estMeters.dataset.rateMin);
      var high = m * Number(estMeters.dataset.rateMax);

      if (estMetersVal) estMetersVal.textContent = toFa(m) + ' متر طول';
      var rangeText = toFa(low) + ' تا ' + toFa(high);
      if (estAmount) estAmount.textContent = rangeText;
      else estResult.textContent = rangeText + ' میلیون تومان';

      if (estWaLink && estMat.selectedIndex >= 0 && estTier.selectedIndex >= 0) {
        var matLabel = estMat.options[estMat.selectedIndex].text;
        var tierLabel = estTier.options[estTier.selectedIndex].text;
        var msg = 'سلام، از برآوردگر سایت دنج نو پیام می‌دهم:\n' +
          'متریال: ' + matLabel + '\n' +
          'متراژ تقریبی: ' + m + ' متر طول\n' +
          'سطح یراق و صفحه: ' + tierLabel + '\n' +
          'بازه برآورد اولیه: ' + low + ' تا ' + high + ' میلیون تومان';
        estWaLink.href = 'https://wa.me/989224011362?text=' + encodeURIComponent(msg);
      }
    }

    // The track is visually mirrored; keep arrow keys aligned with its on-screen direction.
    if (estMeters.dir === 'ltr') {
      estMeters.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        if (e.key === 'ArrowLeft') estMeters.stepUp();
        else estMeters.stepDown();
        estMeters.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }

    [estMat, estMeters, estTier].forEach(function (el) {
      el.addEventListener('input', updateEstimator);
      el.addEventListener('change', updateEstimator);
    });
    updateEstimator();
  })();

  /* ---------- حالت فعال فهرست مطالب مقاله و دکمه کپی پیام آماده ---------- */
  (function () {
    var links = document.querySelectorAll('.mag-contents nav a[href^="#"]');
    if (links.length && 'IntersectionObserver' in window) {
      var map = {};
      links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            links.forEach(function (a) { a.classList.remove('is-active'); });
            var a = map[e.target.id];
            if (a) a.classList.add('is-active');
          }
        });
      }, { rootMargin: '-20% 0px -70% 0px' });
      Object.keys(map).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) obs.observe(el);
      });
    }
    document.querySelectorAll('.mag-copyable').forEach(function (el) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'mag-copy-btn';
      btn.textContent = 'کپی پیام';
      btn.addEventListener('click', function () {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(el.textContent.trim()).then(function () {
          btn.textContent = 'کپی شد!';
          setTimeout(function () { btn.textContent = 'کپی پیام'; }, 1800);
        });
      });
      el.after(btn);
    });
  })();
})();
