'use strict';

/**
 * Témoignages de clients — fichier data/testimonials.json.
 *
 * Règle : uniquement des témoignages réels, transmis par les clients eux-mêmes
 * (message WhatsApp, avis écrit, e-mail), avec leur accord pour la publication.
 * Aucun avis Google n'est recopié ici : les conditions de Google l'interdisent ;
 * la note et les avis Google restent visibles dans la carte intégrée.
 *
 * Format d'une entrée (voir docs/AVIS.md) :
 *   {
 *     "name": "Prénom N.",            // tel que le client accepte d'être cité
 *     "event": "wedding",             // wedding | birthday | baptism | gala | conference | corporate | other
 *     "date": "2026-11",              // mois de l'événement (AAAA-MM)
 *     "lang": "fr",                   // langue du texte d'origine
 *     "text": "Texte du client, sans retouche.",
 *     "source": "whatsapp",           // whatsapp | email | direct
 *     "consent": true                 // obligatoire : accord écrit du client
 *   }
 * La section reste masquée tant qu'aucune entrée valide n'existe.
 */

const fs = require('fs');
const path = require('path');
const { EVENT_TYPES } = require('./validation');

const FILE = path.join(__dirname, '..', 'data', 'testimonials.json');

function clean(value, max) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}

function load(file = FILE) {
  let raw;
  try {
    raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') console.warn(`[testimonials] fichier illisible : ${err.message}`);
    return [];
  }
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((e) => e && e.consent === true)
    .map((e) => ({
      name: clean(e.name, 60),
      event: EVENT_TYPES.includes(e.event) ? e.event : 'other',
      date: /^\d{4}-\d{2}$/.test(e.date || '') ? e.date : '',
      lang: ['fr', 'en', 'de', 'es'].includes(e.lang) ? e.lang : 'fr',
      text: clean(e.text, 600),
      source: ['whatsapp', 'email', 'direct'].includes(e.source) ? e.source : 'direct',
    }))
    .filter((e) => e.name && e.text)
    .sort((a, b) => b.date.localeCompare(a.date));
}

// Lu au démarrage : un ajout sur GitHub est publié au déploiement suivant.
const ENTRIES = load();

/** Types d'événement réellement présents, dans l'ordre du formulaire. */
function eventsPresent(entries = ENTRIES) {
  return EVENT_TYPES.filter((type) => entries.some((e) => e.event === type));
}

module.exports = { ENTRIES, load, eventsPresent };
