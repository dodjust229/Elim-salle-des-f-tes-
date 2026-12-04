/* Initialisation du thème AVANT peinture — évite tout flash.
   Chargé en <head> sans defer. Doit rester minimal et sans dépendance. */
(function () {
  'use strict';
  try {
    var root = document.documentElement;
    var theme = localStorage.getItem('elim-theme') || 'system';
    var comfort = localStorage.getItem('elim-comfort') || 'standard';

    var resolved = theme;
    if (theme === 'system') {
      resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    root.setAttribute('data-theme', resolved);
    root.setAttribute('data-theme-pref', theme);
    root.setAttribute('data-comfort', comfort);
  } catch (e) {
    /* localStorage indisponible : on garde les valeurs par défaut du HTML */
  }
})();
