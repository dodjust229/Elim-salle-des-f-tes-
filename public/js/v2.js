/* ELIM — simulateur, filtre des témoignages et bulle d'aide.
   Aucune dépendance, aucun appel réseau : tout vient des données de la page. */
(function () {
  'use strict';

  function fill(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m; });
  }
  function wa(base, text) { return base + (base.indexOf('?') === -1 ? '?' : '&') + 'text=' + encodeURIComponent(text); }

  /* ---------- Simulateur ---------- */
  var sim = document.querySelector('[data-sim]');
  if (sim) {
    var cfg = {};
    try { cfg = JSON.parse(sim.getAttribute('data-sim-config')); } catch (e) { cfg = null; }
    var form = sim.querySelector('[data-sim-form]');
    var result = sim.querySelector('[data-sim-result]');
    var tpl = sim.querySelector('[data-sim-template]');
    var err = sim.querySelector('[data-sim-error]');
    var guestsInput = form && form.querySelector('[name="guests"]');

    var fmtDate = function (iso) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || '')) return '';
      var p = iso.split('-').map(Number);
      try {
        return new Intl.DateTimeFormat(cfg.dateLocale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(p[0], p[1] - 1, p[2])));
      } catch (e) { return iso; }
    };

    if (cfg && form && result && tpl) {
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var guests = parseInt(guestsInput.value, 10);
        if (!(guests >= 1 && guests <= 2000)) {
          err.hidden = false;
          guestsInput.setAttribute('aria-invalid', 'true');
          guestsInput.focus();
          return;
        }
        err.hidden = true;
        guestsInput.removeAttribute('aria-invalid');
        var checked = form.querySelector('[name="event"]:checked');
        var eventId = checked ? checked.value : 'other';
        var evLabel = (cfg.events.filter(function (e) { return e.id === eventId; })[0] || { label: '' }).label.toLowerCase();
        var dateLabel = fmtDate(form.querySelector('[name="date"]').value);
        var vars = { event: evLabel, guests: guests, date: dateLabel ? fill(cfg.labels.messageDate, { date: dateLabel }) : '' };
        var fitting = cfg.spaces.filter(function (s) { return s.max >= guests; }).sort(function (a, b) { return a.max - b.max; });

        var node = tpl.content.cloneNode(true);
        var slot = function (name) { return node.querySelector('[data-slot="' + name + '"]'); };
        if (fitting.length) {
          var best = fitting[0];
          slot('space').textContent = best.name;
          slot('meta').textContent = fill(cfg.labels.fits, { capacity: best.capacity });
          slot('price').textContent = best.price;
          slot('eur').textContent = '(' + best.eur + ')';
          if (fitting[1]) slot('alt').textContent = fill(cfg.labels.alt, { space: fitting[1].name, price: fitting[1].price });
          else slot('alt').remove();
          slot('link').href = wa(cfg.whatsapp, fill(cfg.labels.message, Object.assign({}, vars, { space: best.name, price: best.price })));
        } else {
          slot('space').textContent = fill(cfg.labels.tooMany, { max: cfg.max });
          slot('meta').remove(); slot('price-row').remove(); slot('alt').remove();
          slot('link').href = wa(cfg.whatsapp, fill(cfg.labels.messageTooMany, vars));
        }
        result.innerHTML = '';
        result.appendChild(node);
        result.hidden = false;
        result.classList.remove('is-in');
        void result.offsetWidth;
        result.classList.add('is-in');
        if (result.getBoundingClientRect().bottom > window.innerHeight) {
          result.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
        }
      });
    }
  }

  /* ---------- Témoignages : filtre par type d'événement ---------- */
  var tBox = document.querySelector('[data-testimonials]');
  if (tBox) {
    var btns = tBox.querySelectorAll('[data-t-filter]');
    Array.prototype.forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-t-filter');
        Array.prototype.forEach.call(btns, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        Array.prototype.forEach.call(tBox.querySelectorAll('[data-t-event]'), function (li) {
          li.hidden = id !== 'all' && li.getAttribute('data-t-event') !== id;
        });
      });
    });
  }

  /* ---------- Bulle d'aide ---------- */
  var box = document.querySelector('[data-assistant]');
  if (!box) return;
  var data;
  try { data = JSON.parse(box.querySelector('[data-assistant-data]').textContent); } catch (e) { return; }
  var fab = box.querySelector('[data-assistant-toggle]');
  var panel = box.querySelector('[data-assistant-panel]');
  var log = box.querySelector('[data-assistant-log]');
  var aForm = box.querySelector('[data-assistant-form]');
  var input = box.querySelector('[data-assistant-input]');
  var closeBtn = box.querySelector('[data-assistant-close]');
  box.hidden = false;

  function norm(s) {
    return ' ' + String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  }
  // Sujet le plus probable : nombre de mots-clés trouvés (les sujets non
  // renseignés passent en premier pour ne jamais répondre à côté).
  function answer(q) {
    var n = norm(q);
    var best = null, bestScore = 0;
    data.topics.forEach(function (topic) {
      var score = 0;
      topic.words.forEach(function (w) { if (n.indexOf(w) !== -1) score += 2; });
      if (score && topic.boost) score += topic.boost;
      if ((topic.id === 'greeting' || topic.id === 'thanks') && score) score = 0.5;
      if (score > bestScore) { bestScore = score; best = topic.id; }
    });
    if (!best || best === 'unknown' || !data.answers[best]) return null;
    return data.answers[best];
  }

  function add(text, who) {
    var p = document.createElement('p');
    p.className = 'assistant-msg assistant-msg--' + who;
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }
  function handoff(question) {
    var p = add(data.fallback, 'bot');
    var a = document.createElement('a');
    a.className = 'btn btn-whatsapp btn-sm assistant-handoff';
    a.href = wa(data.whatsappBase, fill(data.handoffMessage, { question: question }));
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = data.handoffLabel;
    p.appendChild(document.createElement('br'));
    p.appendChild(a);
  }
  function ask(q) {
    q = String(q || '').trim().slice(0, 200);
    if (!q) return;
    add(q, 'user');
    var reply = answer(q);
    window.setTimeout(function () { if (reply) add(reply, 'bot'); else handoff(q); }, 240);
  }

  function setOpen(open) {
    fab.setAttribute('aria-expanded', String(open));
    box.classList.toggle('is-open', open);
    if (open) {
      panel.hidden = false;
      requestAnimationFrame(function () { panel.classList.add('is-open'); });
      window.setTimeout(function () { input.focus({ preventScroll: true }); }, 60);
    } else {
      panel.classList.remove('is-open');
      window.setTimeout(function () { if (fab.getAttribute('aria-expanded') === 'false') panel.hidden = true; }, 260);
      fab.focus({ preventScroll: true });
    }
  }
  fab.addEventListener('click', function () { setOpen(fab.getAttribute('aria-expanded') !== 'true'); });
  closeBtn.addEventListener('click', function () { setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fab.getAttribute('aria-expanded') === 'true') setOpen(false); });
  aForm.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); input.value = ''; });
  Array.prototype.forEach.call(box.querySelectorAll('[data-assistant-chip]'), function (c) {
    c.addEventListener('click', function () { ask(c.textContent); });
  });
})();
