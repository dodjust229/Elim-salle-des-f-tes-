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
      'main section h2, main section h2 + p, main picture, main figure, main form'
    );
    var items = Array.prototype.filter.call(targets, function (el) {
      return !el.classList.contains('seq-in')
        && !el.closest('.hero-pro, .lightbox, .deco-rail, .rail')
        && !(h1 && h1.parentElement && h1.parentElement.contains(el));
    });
    if (!items.length) return;

    items.forEach(function (el, i) {
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--rd', ((i % 3) * 70) + 'ms');
    });
    root.classList.add('reveal-on');

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });
  } catch (err) {
    root.classList.remove('reveal-on'); // en cas d'erreur, le contenu reste visible
  }
})();
