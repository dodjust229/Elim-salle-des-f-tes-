/* ELIM — animations discrètes. À charger avec "defer". Aucune dépendance. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  try {
    // 1. Séquence d'ouverture : les éléments autour du titre principal apparaissent l'un après l'autre
    var h1 = document.querySelector('main h1');
    if (h1 && h1.parentElement) {
      Array.prototype.slice.call(h1.parentElement.children, 0, 6).forEach(function (el, i) {
        el.style.setProperty('--rd', (i * 90) + 'ms');
        el.classList.add('seq-in');
      });
    }

    // 2. Apparition discrète au défilement : titres de section, images, formulaire
    var targets = document.querySelectorAll(
      'main section h2, main section h2 + p, main picture, main figure, main form, main .index-row, main .eyebrow'
    );
    var items = Array.prototype.filter.call(targets, function (el) {
      return !el.classList.contains('seq-in')
        && !el.closest('.hero-pro, .lightbox, .deco-rail, .rail')
        && !(h1 && h1.parentElement && h1.parentElement.contains(el));
    });
    if (!items.length) return;

    items.forEach(function (el, i) {
      el.setAttribute('data-reveal', '');
      var d = (i % 3) * 70;
      if (el.classList.contains('index-row') && el.parentElement) {
        d = Math.min(Array.prototype.indexOf.call(el.parentElement.children, el), 5) * 80;
      }
      el.style.setProperty('--rd', d + 'ms');
    });
    root.classList.add('reveal-on');

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in', 'is-vis');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });

    // Filet de sécurité : si l'observateur rate un élément (saut d'ancre, défilement très rapide),
    // on révèle tout ce qui est déjà à l'écran ou au-dessus.
    var pending = items.slice();
    var sweep = function () {
      var vh = window.innerHeight || 800;
      pending = pending.filter(function (el) {
        if (el.getBoundingClientRect().top < vh * 0.95) { el.classList.add('is-in', 'is-vis'); return false; }
        return true;
      });
    };
    var t = 0;
    window.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(sweep, 140); }, { passive: true });
    window.addEventListener('load', sweep);
  } catch (err) {
    root.classList.remove('reveal-on'); // en cas d'erreur, le contenu reste visible
  }
})();
