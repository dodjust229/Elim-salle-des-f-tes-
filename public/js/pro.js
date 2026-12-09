/* ELIM — apparitions discrètes au défilement. Chargé avec « defer », sans dépendance.
   Seuls les éléments situés sous la ligne de flottaison au chargement sont animés :
   le contenu déjà visible n'est jamais masqué, et tout est affiché si le script échoue. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;

  try {
    // Séquence d'ouverture autour du titre principal.
    var h1 = document.querySelector('main h1');
    var intro = h1 && h1.parentElement;
    if (intro) {
      Array.prototype.slice.call(intro.children, 0, 6).forEach(function (el, i) {
        el.style.setProperty('--rd', (i * 80) + 'ms');
        el.classList.add('seq-in');
      });
    }

    var selector = [
      'main section .section-head', 'main .space-media', 'main .space-body', 'main .price-note',
      'main .compare-wrap', 'main .event-grid > li', 'main .space-cards > li', 'main .mosaic-item',
      'main .grid > *', 'main .steps > li', 'main .split-media', 'main .split-copy', 'main .cta-band',
      'main .contact-actions > li', 'main .deco-card', 'main .gallery-cell', 'main form'
    ].join(',');
    var fold = window.innerHeight * 0.92;
    var items = Array.prototype.filter.call(document.querySelectorAll(selector), function (el) {
      return !(intro && intro.contains(el)) && !el.closest('.hero-pro, .lightbox, .deco-rail') && el.getBoundingClientRect().top > fold;
    });
    if (!items.length) return;

    // Décalage léger entre éléments voisins d'une même rangée.
    items.forEach(function (el) {
      var siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--rd', ((siblings % 3) * 70) + 'ms');
      el.setAttribute('data-reveal', '');
    });
    root.classList.add('reveal-on');

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });

    // Saut direct vers une ancre ou impression : tout afficher.
    var revealAll = function () { items.forEach(function (el) { el.classList.add('is-in'); }); };
    window.addEventListener('beforeprint', revealAll);
    window.addEventListener('hashchange', revealAll);
  } catch (err) {
    root.classList.remove('reveal-on');
  }
})();
