/* Initialisation du thème AVANT peinture — évite tout flash.
   Chargé dans <head> sans defer. Doit rester minimal et sans dépendance.
   Synchronise aussi <meta name="theme-color"> avec le thème appliqué. */
(function () {
  'use strict';
  var root = document.documentElement;
  var COLORS = { light: '#f6f1e7', dark: '#14110d' };
  function syncThemeColor() {
    var meta = document.querySelector('meta[data-theme-color]');
    if (!meta) return;
    var theme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    meta.setAttribute('content', COLORS[theme]);
  }
  try {
    var theme = localStorage.getItem('elim-theme') || 'system';
    var comfort = localStorage.getItem('elim-comfort') || 'standard';
    var resolved = theme;
    if (theme === 'system') resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    root.setAttribute('data-theme', resolved);
    root.setAttribute('data-theme-pref', theme);
    root.setAttribute('data-comfort', comfort);
  } catch (e) { /* localStorage indisponible : valeurs par défaut du HTML */ }
  syncThemeColor();
  if ('MutationObserver' in window) new MutationObserver(syncThemeColor).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();
