(function () {
  var STORAGE_KEY = 'stt_selected_desk_theme';

  function applySttTheme(raw) {
    var val = String(raw || '').trim().toLowerCase();
    var root = document.documentElement;
    if (val === 'sage teal' || val === 'sage-teal' || val === 'sage_teal') {
      root.setAttribute('data-stt-theme', 'sage-teal');
      root.setAttribute('data-theme', 'light');
      try { localStorage.setItem(STORAGE_KEY, 'Sage Teal'); } catch (e) {}
      return 'Sage Teal';
    }
    root.removeAttribute('data-stt-theme');
    if (val === 'dark') {
      root.setAttribute('data-theme-mode', 'dark');
      root.setAttribute('data-theme', 'dark');
      try { localStorage.setItem(STORAGE_KEY, 'Dark'); } catch (e) {}
      return 'Dark';
    }
    if (val === 'automatic') {
      var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme-mode', 'automatic');
      root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
      try { localStorage.setItem(STORAGE_KEY, 'Automatic'); } catch (e) {}
      return 'Automatic';
    }
    if (val === 'light') {
      root.setAttribute('data-theme-mode', 'light');
      root.setAttribute('data-theme', 'light');
    }
    try { localStorage.setItem(STORAGE_KEY, 'Light'); } catch (e) {}
    return 'Light';
  }

  function getSavedTheme() {
    var bootTheme = window.frappe && frappe.boot && frappe.boot.user && frappe.boot.user.desk_theme;
    var lsTheme = null;
    try { lsTheme = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    // Prefer DB bootTheme if it is explicitly Sage Teal, Dark, or Automatic; if DB defaulted to Light while localStorage is Sage Teal, keep Sage Teal
    if (bootTheme && bootTheme.toLowerCase() !== 'light') return bootTheme;
    if (lsTheme) return lsTheme;
    return bootTheme || 'Light';
  }

  applySttTheme(getSavedTheme());

  function patchSwitcher(SwitcherClass) {
    if (!SwitcherClass || SwitcherClass.__sttPatched) return SwitcherClass;
    SwitcherClass.__sttPatched = true;

    SwitcherClass.prototype.refresh = function () {
      var isSage = document.documentElement.getAttribute('data-stt-theme') === 'sage-teal';
      this.current_theme = isSage ? 'sage-teal' : (document.documentElement.getAttribute('data-theme-mode') || 'light');
      this.fetch_themes().then(() => {
        this.render();
      });
    };

    var origFetch = SwitcherClass.prototype.fetch_themes;
    SwitcherClass.prototype.fetch_themes = function () {
      var self = this;
      return origFetch.apply(this, arguments).then(function (themes) {
        var list = Array.isArray(themes) ? themes : (self.themes || []);
        if (!list.some(function (t) { return t.name === 'sage-teal'; })) {
          list.unshift({
            name: 'sage-teal',
            label: __('Sage Teal'),
            info: __('PrintStoreAmaze Sage Teal & Split View Theme'),
          });
        }
        self.themes = list;
        return list;
      });
    };

    SwitcherClass.prototype.toggle_theme = function (theme) {
      var dbVal = applySttTheme(theme);
      this.current_theme = dbVal === 'Sage Teal' ? 'sage-teal' : dbVal.toLowerCase();
      if (window.frappe && frappe.boot && frappe.boot.user) {
        frappe.boot.user.desk_theme = dbVal;
      }
      frappe.show_alert(__('Theme Changed to {0}', [dbVal]), 3);
      frappe.xcall('sage_teal_theme.api.switch_theme', {
        theme: dbVal,
      });
    };

    return SwitcherClass;
  }

  var bootPoller = setInterval(function () {
    if (window.frappe && frappe.ui && frappe.ui.ThemeSwitcher) {
      patchSwitcher(frappe.ui.ThemeSwitcher);
    }
    if (window.frappe && frappe.boot && frappe.boot.user) {
      clearInterval(bootPoller);
      applySttTheme(getSavedTheme());
      if (frappe.ui && frappe.ui.ThemeSwitcher) {
        patchSwitcher(frappe.ui.ThemeSwitcher);
      }
    }
  }, 50);
  setTimeout(function () { clearInterval(bootPoller); }, 6000);

  if (window.frappe && typeof frappe.ready === 'function') {
    frappe.ready(function () {
      applySttTheme(getSavedTheme());
    });
  }
})();

// Mobile Navigation Theme Menu Support (Frappe v16 mobile_nav.js)
(function () {
  var injectMobileSageTeal = function () {
    document.querySelectorAll('.desk-mobile-sheet, .mobile-nav-sheet, .dropdown-menu, [role="dialog"]').forEach(function (sheet) {
      if (sheet.querySelector('.stt-mobile-sage-option')) return;
      var items = Array.from(sheet.querySelectorAll('a, button, li, div[role="button"], .theme-option'));
      var darkOrAuto = items.find(function (el) {
        var t = (el.textContent || '').trim();
        return t === 'Automatic' || t === 'Dark';
      });
      var hasLight = items.some(function (el) {
        return (el.textContent || '').trim() === 'Light';
      });
      if (!darkOrAuto || !hasLight) return;

      var clone = darkOrAuto.cloneNode(true);
      clone.classList.add('stt-mobile-sage-option');
      // Replace visible text node with "Sage Teal"
      var replaced = false;
      clone.querySelectorAll('*').forEach(function (child) {
        if (!replaced && child.children.length === 0 && child.textContent.trim().length > 0) {
          child.textContent = 'Sage Teal';
          replaced = true;
        }
      });
      if (!replaced) clone.textContent = 'Sage Teal';

      clone.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        document.documentElement.setAttribute('data-stt-theme', 'sage-teal');
        document.documentElement.setAttribute('data-theme', 'light');
        try { localStorage.setItem('stt_selected_desk_theme', 'Sage Teal'); } catch (err) {}
        if (window.frappe && frappe.boot && frappe.boot.user) {
          frappe.boot.user.desk_theme = 'Sage Teal';
        }
        if (window.frappe && frappe.show_alert) {
          frappe.show_alert(__('Theme Changed to Sage Teal'), 3);
        }
        if (window.frappe && frappe.xcall) {
          frappe.xcall('sage_teal_theme.api.switch_theme', { theme: 'Sage Teal' });
        }
      });

      darkOrAuto.parentNode.insertBefore(clone, darkOrAuto);
    });
  };

  if (window.MutationObserver && document.body) {
    var mObs = new MutationObserver(injectMobileSageTeal);
    mObs.observe(document.body, { childList: true, subtree: true });
  }
  setInterval(injectMobileSageTeal, 800);
})();
