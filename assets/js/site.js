/* دنج نو — اسکریپت مشترک صفحات سایت
   شامل: منوی کشویی «مشاوره رایگان»، فیلتر نمونه‌کارها، فیلتر و جست‌وجوی مجله و فرم‌های تماس */
(function () {
  'use strict';

  var persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function toFa(num) {
    return String(num).replace(/\d/g, function (d) { return persianDigits[Number(d)]; });
  }

  /* ---------- منوی کشویی مشاوره رایگان ---------- */
  (function () {
    var btn = document.getElementById('consult-dropdown-btn');
    var menu = document.getElementById('consult-dropdown-menu');
    var wrap = document.getElementById('consult-dropdown');
    if (!btn || !menu || !wrap) return;

    function closeMenu() {
      menu.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', 'false');
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (menu.hasAttribute('hidden')) {
        menu.removeAttribute('hidden');
        btn.setAttribute('aria-expanded', 'true');
      } else {
        closeMenu();
      }
    });
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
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
          tabs[j].classList.remove('bg-light-primary', 'text-light-on-primary');
          tabs[j].classList.add.apply(tabs[j].classList, restClass);
          if (tabs[j] !== this) tabs[j].classList.add('bg-light-surface-container-lowest');
        }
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

  /* ---------- فیلتر، برچسب موضوعی و جست‌وجوی مجله ---------- */
  (function () {
    var tabs = document.querySelectorAll('.journal-tab');
    var cards = document.querySelectorAll('.journal-card');
    var topicChips = document.querySelectorAll('.topic-chip');
    if (!tabs.length || !cards.length) return;

    var countEl = document.getElementById('journal-count');
    var emptyEl = document.getElementById('journal-empty');
    var resetBtn = document.getElementById('journal-reset-btn');
    var searchForm = document.getElementById('journal-search-form');
    var searchInput = document.getElementById('journal-search-input');
    var activeFilter = 'all';

    function applyFilters() {
      var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var visible = 0;

      for (var i = 0; i < cards.length; i++) {
        var cat = cards[i].getAttribute('data-category');
        var text = ((cards[i].getAttribute('data-search') || '') + ' ' + cards[i].textContent).toLowerCase();
        var matchesCat = activeFilter === 'all' || cat === activeFilter;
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
          tabs[j].classList.add('bg-light-primary', 'text-light-on-primary');
          tabs[j].classList.remove('bg-light-surface-container-low', 'border', 'border-light-outline-variant', 'text-light-on-surface-variant');
        } else {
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
  })();

  /* ---------- فرم‌های تماس (نمایش پیام موفقیت) ---------- */
  (function () {
    var forms = [
      ['contact-form', 'contact-form-status'],
      ['home-contact-form', 'home-contact-status']
    ];
    forms.forEach(function (pair) {
      var form = document.getElementById(pair[0]);
      var status = document.getElementById(pair[1]);
      if (!form || !status) return;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        status.removeAttribute('hidden');
        form.reset();
      });
    });
  })();
})();
