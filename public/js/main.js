/* ELIM Salle des Fêtes — interactions principales
   - Menu mobile accessible
   - Contrôles thème (clair/sombre/système) + confort visuel (3 niveaux)
   - Mémorisation des préférences
   - Lightbox galerie accessible (clavier, tactile, Échap)
   - Soumission du formulaire (état d'envoi)
   Aucune dépendance externe. */
(function () {
  'use strict';

  var root = document.documentElement;
  var mqDark = window.matchMedia('(prefers-color-scheme: dark)');

  /* ---------- Préférences ---------- */
  function getPref(key, fallback) {
    try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; }
  }
  function setPref(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  function applyTheme(pref) {
    var resolved = pref === 'system' ? (mqDark.matches ? 'dark' : 'light') : pref;
    root.setAttribute('data-theme', resolved);
    root.setAttribute('data-theme-pref', pref);
    syncSegments('[data-theme-group]', '[data-theme-value]', pref);
  }

  function applyComfort(value) {
    root.setAttribute('data-comfort', value);
    syncSegments('[data-comfort-group]', '[data-comfort-value]', value);
  }

  function syncSegments(groupSel, btnSel, active) {
    document.querySelectorAll(groupSel).forEach(function (group) {
      group.querySelectorAll(btnSel).forEach(function (btn) {
        var val = btn.getAttribute(btnSel.slice(1, -1));
        btn.setAttribute('aria-checked', String(val === active));
      });
    });
  }

  // Réagir au changement système si préférence = system
  function onSystemChange() {
    if (getPref('elim-theme', 'system') === 'system') applyTheme('system');
  }
  if (mqDark.addEventListener) mqDark.addEventListener('change', onSystemChange);
  else if (mqDark.addListener) mqDark.addListener(onSystemChange);

  // Boutons thème
  document.querySelectorAll('[data-theme-value]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-theme-value');
      setPref('elim-theme', val);
      applyTheme(val);
    });
  });

  // Boutons confort
  document.querySelectorAll('[data-comfort-value]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var val = btn.getAttribute('data-comfort-value');
      setPref('elim-comfort', val);
      applyComfort(val);
    });
  });

  // État initial des segments
  applyTheme(getPref('elim-theme', 'system'));
  applyComfort(getPref('elim-comfort', 'standard'));

  /* ---------- Menu mobile ---------- */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var nav = document.querySelector('[data-nav]');
  var navLabel = document.querySelector('[data-nav-toggle-label]');

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    root.classList.remove('nav-open');
    navToggle.setAttribute('aria-expanded', 'false');
    if (navLabel) navLabel.textContent = navLabel.getAttribute('data-open-label') || navLabel.textContent;
  }

  if (navToggle && nav) {
    // Mémorise le libellé d'ouverture
    if (navLabel) navLabel.setAttribute('data-open-label', navLabel.textContent);

    navToggle.addEventListener('click', function () {
      var open = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
      root.classList.toggle('nav-open', !open);
      if (navLabel) {
        var openLabel = navLabel.getAttribute('data-open-label');
        var closeLabel = navLabel.getAttribute('data-close-label') || openLabel;
        navLabel.textContent = !open ? closeLabel : openLabel;
      }
    });

    // Fermer au clic sur un lien
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeNav);
    });

    // Fermer avec Échap
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        closeNav();
        navToggle.focus();
      }
    });

    // Fermer au clic extérieur
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || navToggle.contains(e.target)) return;
      closeNav();
    });
  }

  if (window.matchMedia) {
    var mqDesktop = window.matchMedia('(min-width: 1241px)');
    var onDesktop = function (e) { if (e.matches) closeNav(); };
    if (mqDesktop.addEventListener) mqDesktop.addEventListener('change', onDesktop);
  }

  /* ---------- En-tête : fond plein après défilement (accueil) ---------- */
  var header = document.querySelector('[data-header]');
  if (header) {
    var ticking = false;
    var updateHeader = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateHeader); }
    }, { passive: true });
    updateHeader();
  }

  /* ---------- Carrousel Décorations (mobile) ---------- */
  document.querySelectorAll('[data-carousel]').forEach(function (car) {
    var track = car.querySelector('[data-carousel-track]');
    var items = Array.prototype.slice.call(car.querySelectorAll('[data-carousel-item]'));
    var controls = car.querySelector('[data-carousel-controls]');
    var btnP = car.querySelector('[data-carousel-prev]');
    var btnN = car.querySelector('[data-carousel-next]');
    var dotsBox = car.querySelector('[data-carousel-dots]');
    if (!track || items.length < 2 || !controls) return;
    var dots = items.map(function () {
      var d = document.createElement('span');
      d.className = 'carousel-dot';
      dotsBox.appendChild(d);
      return d;
    });
    function scrolls() { return track.scrollWidth > track.clientWidth + 4; }
    function index() {
      var center = track.scrollLeft + track.clientWidth / 2;
      var best = 0, dist = Infinity;
      items.forEach(function (it, i) {
        var c = it.offsetLeft - track.offsetLeft + it.offsetWidth / 2;
        var d = Math.abs(c - center);
        if (d < dist) { dist = d; best = i; }
      });
      return best;
    }
    function update() {
      controls.hidden = !scrolls();
      var i = index();
      dots.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
      if (btnP) btnP.disabled = track.scrollLeft <= 2;
      if (btnN) btnN.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    }
    function go(i) {
      i = Math.max(0, Math.min(items.length - 1, i));
      var it = items[i];
      var left = it.offsetLeft - track.offsetLeft - (track.clientWidth - it.offsetWidth) / 2;
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' });
    }
    if (btnP) btnP.addEventListener('click', function () { go(index() - 1); });
    if (btnN) btnN.addEventListener('click', function () { go(index() + 1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(index() + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(index() - 1); }
    });
    var raf = 0;
    track.addEventListener('scroll', function () {
      if (raf) return;
      raf = window.requestAnimationFrame(function () { raf = 0; update(); });
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- Galerie : filtres (liens ?cat=… améliorés sans rechargement) ---------- */
  var galleryRoot = document.querySelector('[data-gallery]');
  var cells = galleryRoot ? Array.prototype.slice.call(galleryRoot.querySelectorAll('[data-categories]')) : [];
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function applyFilter(cat, opts) {
    if (!galleryRoot) return;
    var links = galleryRoot.querySelectorAll('[data-filter]');
    var known = Array.prototype.some.call(links, function (l) { return l.getAttribute('data-filter') === cat; });
    if (!known) cat = 'all';
    links.forEach(function (l) {
      if (l.getAttribute('data-filter') === cat) l.setAttribute('aria-current', 'true');
      else l.removeAttribute('aria-current');
    });
    cells.forEach(function (cell) {
      var show = cat === 'all' || (' ' + cell.getAttribute('data-categories') + ' ').indexOf(' ' + cat + ' ') !== -1;
      var wasHidden = cell.hidden;
      cell.hidden = !show;
      cell.classList.remove('is-entering');
      if (show && wasHidden && !reduceMotion) {
        void cell.offsetWidth;
        cell.classList.add('is-entering');
      }
    });
    galleryRoot.querySelectorAll('[data-intro]').forEach(function (el) {
      el.hidden = el.getAttribute('data-intro') !== cat;
    });
    galleryRoot.setAttribute('data-active', cat);
    var query = cat === 'all' ? '' : '?cat=' + encodeURIComponent(cat);
    if (opts && opts.push && window.history && history.pushState) {
      history.pushState({ cat: cat }, '', window.location.pathname + query);
    }
    // Le sélecteur de langue conserve le filtre actif.
    document.querySelectorAll('[data-lang-link]').forEach(function (a) {
      a.setAttribute('href', a.getAttribute('href').split('?')[0] + query);
    });
  }

  if (galleryRoot) {
    galleryRoot.querySelectorAll('[data-filter]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        applyFilter(link.getAttribute('data-filter'), { push: true });
      });
    });
    window.addEventListener('popstate', function () {
      var match = /[?&]cat=([^&]+)/.exec(window.location.search);
      applyFilter(match ? decodeURIComponent(match[1]) : 'all');
    });
  }

  /* ---------- Visionneuse ---------- */
  var lightbox = document.querySelector('[data-lightbox]');
  if (lightbox) {
    var lbImg = lightbox.querySelector('[data-lb-img]');
    var lbCaption = lightbox.querySelector('[data-lb-caption]');
    var lbCounter = lightbox.querySelector('[data-lb-counter]');
    var btnClose = lightbox.querySelector('[data-lb-close]');
    var btnPrev = lightbox.querySelector('[data-lb-prev]');
    var btnNext = lightbox.querySelector('[data-lb-next]');
    var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-gallery-trigger]'));
    var current = 0;
    var lastFocused = null;
    var counterTpl = lightbox.getAttribute('data-counter-tpl') || '{current} / {total}';

    var visibleTriggers = function () {
      return triggers.filter(function (t) {
        var cell = t.closest('[data-categories]');
        return !cell || !cell.hidden;
      });
    };

    var show = function (index) {
      var list = visibleTriggers();
      if (!list.length) return;
      current = (index + list.length) % list.length;
      var trigger = list[current];
      var alt = trigger.getAttribute('data-alt') || '';
      lbImg.setAttribute('src', trigger.getAttribute('data-full'));
      lbImg.setAttribute('alt', alt);
      if (lbCaption) lbCaption.textContent = alt;
      if (lbCounter) {
        lbCounter.textContent = counterTpl.replace('{current}', String(current + 1)).replace('{total}', String(list.length));
      }
      // Précharge l'image suivante pour une navigation fluide.
      var nextTrigger = list[(current + 1) % list.length];
      if (nextTrigger) { var pre = new Image(); pre.src = nextTrigger.getAttribute('data-full'); }
    };

    var open = function (index) {
      lastFocused = document.activeElement;
      show(index);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (btnClose) btnClose.focus();
    };

    var close = function () {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    };

    var next = function () { show(current + 1); };
    var prev = function () { show(current - 1); };

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        open(visibleTriggers().indexOf(trigger));
      });
    });

    if (btnClose) btnClose.addEventListener('click', close);
    if (btnNext) btnNext.addEventListener('click', next);
    if (btnPrev) btnPrev.addEventListener('click', prev);

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) close();
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
      else if (e.key === 'Tab') {
        var focusables = lightbox.querySelectorAll('button');
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    var touchStartX = 0;
    var touchStartY = 0;
    lightbox.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    lightbox.addEventListener('touchend', function (e) {
      if (e.changedTouches.length !== 1) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) next(); else prev();
      }
    }, { passive: true });
  }

  /* ---------- Formulaire : état d'envoi ---------- */
  var form = document.querySelector('[data-booking-form]');
  if (form) {
    var submitBtn = form.querySelector('[type="submit"]');
    var idleLabel = submitBtn ? submitBtn.textContent : '';
    form.addEventListener('submit', function () {
      if (!submitBtn) return;
      submitBtn.disabled = true;
      var sending = submitBtn.getAttribute('data-sending-label');
      if (sending) submitBtn.textContent = sending;
    });
    // Retour depuis WhatsApp (cache de navigation) : le bouton redevient utilisable.
    window.addEventListener('pageshow', function () {
      if (!submitBtn) return;
      submitBtn.disabled = false;
      submitBtn.textContent = idleLabel;
    });
  }

  /* ---------- Panneau de réglages ---------- */
  var settingsToggle = document.querySelector('[data-settings-toggle]');
  var settingsPanel = document.querySelector('[data-settings-panel]');
  var settingsClose = document.querySelector('[data-settings-close]');
  function closeSettings() {
    if (!settingsToggle || !settingsPanel) return;
    settingsPanel.classList.remove('is-open');
    settingsPanel.setAttribute('aria-hidden', 'true');
    settingsPanel.setAttribute('inert', '');
    settingsToggle.setAttribute('aria-expanded', 'false');
  }
  function openSettings() {
    if (!settingsToggle || !settingsPanel) return;
    settingsPanel.classList.add('is-open');
    settingsPanel.setAttribute('aria-hidden', 'false');
    settingsPanel.removeAttribute('inert');
    settingsToggle.setAttribute('aria-expanded', 'true');
    if (settingsClose) settingsClose.focus();
  }
  if (settingsToggle && settingsPanel) {
    settingsToggle.addEventListener('click', function () {
      if (settingsToggle.getAttribute('aria-expanded') === 'true') closeSettings();
      else openSettings();
    });
    if (settingsClose) settingsClose.addEventListener('click', function () {
      closeSettings();
      settingsToggle.focus();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && settingsToggle.getAttribute('aria-expanded') === 'true') {
        closeSettings();
        settingsToggle.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (settingsToggle.getAttribute('aria-expanded') !== 'true') return;
      if (settingsPanel.contains(e.target) || settingsToggle.contains(e.target)) return;
      closeSettings();
    });
  }

  /* Sélecteur de langue : le serveur conserve déjà les paramètres ; on ajoute l'ancre. */
  document.querySelectorAll('[data-lang-link]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (!window.location.hash) return;
      event.preventDefault();
      window.location.assign(link.getAttribute('href') + window.location.hash);
    });
  });

})();