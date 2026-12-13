'use strict';

/**
 * Données partagées par les blocs de conversion de l'accueil :
 * FAQ, simulateur, visite, avis et bulle d'aide.
 *
 * Tout provient du catalogue, des coordonnées et des traductions : aucune
 * valeur n'est saisie deux fois. La bulle d'aide ne fait appel à aucun
 * service extérieur : elle compare la question à des mots-clés et renvoie
 * une réponse écrite à partir de ces données, ou propose WhatsApp.
 */

const catalog = require('./catalog');
const { BUSINESS, whatsappUrl } = require('./business');
const { EVENT_TYPES } = require('./validation');
const testimonials = require('./testimonials');

// Mots-clés sans accents, toutes langues confondues (un visiteur peut écrire
// en anglais sur la page française). L'ordre compte en cas d'égalité.
const TOPICS = [
  // Sujets que le site ne renseigne pas encore : réponse « WhatsApp » directe,
  // pour ne jamais répondre à côté (ex. « parking » ne doit pas donner l'adresse).
  { id: 'unknown', boost: 100, words: ['parking', 'garer', 'stationnement', 'voiture', 'park', 'parken', 'aparcar', 'aparcamiento', 'groupe electrogene', 'electrogene', 'generateur', 'coupure', 'courant', 'electricite', 'generator', 'power', 'strom', 'luz', 'traiteur', 'cuisine', 'nourriture', 'repas', 'boisson', 'catering', 'caterer', 'food', 'drinks', 'essen', 'comida', 'bebida', 'heure de fin', 'jusqu a quelle heure', 'minuit', 'finir', 'fin de soiree', 'end time', 'midnight', 'how late', 'ende', 'mitternacht', 'medianoche', 'acompte', 'avance', 'caution', 'arrhes', 'paiement', 'payer', 'deposit', 'payment', 'pay', 'anzahlung', 'zahlung', 'deposito', 'senal', 'pago', 'ouvert', 'horaire', 'opening hours', 'offnungszeiten', 'horario', 'securite', 'gardien', 'security', 'chaise supplementaire'] },
  { id: 'thanks', words: ['merci', 'thanks', 'thank you', 'danke', 'gracias'] },
  { id: 'greeting', words: ['bonjour', 'bonsoir', 'salut', 'hello', 'hi ', 'hallo', 'guten tag', 'hola', 'buenas'] },
  { id: 'esplanade', words: ['esplanade', 'exterieur', 'plein air', 'dehors', 'outdoor', 'outside', 'open air', 'aussen', 'draussen', 'explanada', 'aire libre', 'exterior'] },
  { id: 'price', boost: 3, words: ['prix', 'tarif', 'cout', 'combien coute', 'combien ca coute', 'budget', 'cher', 'fcfa', 'francs', 'devis', 'price', 'cost', 'how much', 'rate', 'quote', 'preis', 'kosten', 'kostet', 'precio', 'cuesta', 'cuanto', 'presupuesto', 'tarifa', 'euro'] },
  { id: 'capacity', words: ['invite', 'personne', 'place', 'capacite', 'combien de', 'nombre', 'monde', 'guest', 'people', 'capacity', 'how many', 'seat', 'gaste', 'personen', 'wie viele', 'kapazitat', 'invitado', 'personas', 'capacidad', 'cuantos'] },
  { id: 'address', words: ['adresse', 'ou se trouve', 'ou etes', 'situe', 'localisation', 'itineraire', 'plan', 'carte', 'sobetex', 'plage', 'quartier', 'address', 'where', 'location', 'directions', 'map', 'adresse', 'wo ', 'lage', 'karte', 'direccion', 'donde', 'ubicacion', 'mapa', 'playa'] },
  { id: 'duration', words: ['duree', 'combien d heure', 'heures', 'heure supplementaire', 'temps', 'duration', 'how long', 'hours', 'extra hour', 'dauer', 'stunden', 'wie lange', 'duracion', 'horas', 'cuanto tiempo'] },
  { id: 'inclusions', words: ['inclus', 'compris', 'comprend', 'sono', 'son', 'nappe', 'housse', 'lumiere', 'eclairage', 'assiette', 'couvert', 'formule', 'included', 'include', 'sound', 'lighting', 'linen', 'plates', 'package', 'inklusive', 'inbegriffen', 'ton', 'licht', 'paket', 'incluye', 'incluido', 'sonido', 'iluminacion', 'formula'] },
  { id: 'aircon', words: ['clim', 'climatise', 'climatisation', 'chaleur', 'air condition', 'aircon', ' ac ', 'klima', 'climatizado', 'aire acondicionado'] },
  { id: 'decoration', words: ['deco', 'decoration', 'decor', 'theme', 'couleur', 'fleur', 'decorat', 'colour', 'color', 'flowers', 'dekoration', 'farbe', 'blumen', 'decoracion', 'flores'] },
  { id: 'visit', boost: 2, words: ['visite', 'visiter', 'voir la salle', 'passer voir', 'venir voir', 'visit', 'see the', 'tour', 'besichtig', 'ansehen', 'visitar', 'ver el salon'] },
  { id: 'booking', words: ['reserv', 'louer', 'location', 'disponib', 'dispo', 'date', 'libre', 'book', 'rent', 'availab', 'buchen', 'mieten', 'verfugbar', 'termin', 'alquilar', 'disponible', 'fecha'] },
  { id: 'contact', words: ['contact', 'telephone', 'numero', 'appeler', 'whatsapp', 'mail', 'joindre', 'phone', 'call', 'number', 'email', 'anrufen', 'telefon', 'nummer', 'llamar', 'telefono', 'correo'] },
  { id: 'events', words: ['mariage', 'anniversaire', 'bapteme', 'communion', 'gala', 'conference', 'seminaire', 'entreprise', 'evenement', 'wedding', 'birthday', 'christening', 'seminar', 'corporate', 'event', 'hochzeit', 'geburtstag', 'taufe', 'veranstaltung', 'boda', 'cumpleanos', 'bautizo', 'evento'] },
];

function facts(t, lang) {
  const byId = Object.fromEntries(catalog.SPACES.map((s) => [s.id, s]));
  return {
    ground: catalog.capacityLabel(byId.ground),
    first: catalog.capacityLabel(byId.first),
    esplanade: catalog.capacityLabel(byId.esplanade),
    priceGround: catalog.formatAmount(catalog.startingPrice(byId.ground), lang),
    priceFirst: catalog.formatAmount(catalog.startingPrice(byId.first), lang),
    priceEsplanade: catalog.formatAmount(catalog.startingPrice(byId.esplanade), lang),
    hours: catalog.CONDITIONS.standardHours,
    extraHour: catalog.formatAmount(catalog.CONDITIONS.extraHourPrice, lang),
    whatsapp: BUSINESS.whatsappDisplay,
    phone: BUSINESS.phones.primary.display,
    email: BUSINESS.email,
    plusCode: BUSINESS.google.plusCode,
    max: catalog.maxCapacity(),
  };
}

function faq(t, lang) {
  const vars = facts(t, lang);
  return t('home.faq.items').map((item) => ({
    q: item.q,
    a: item.a.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)),
  }));
}

/** Données du simulateur, réutilisées côté serveur (repli sans JS) et navigateur. */
function simulatorData(t, lang) {
  return {
    max: catalog.maxCapacity(),
    spaces: catalog.SPACES.map((s) => ({
      id: s.id,
      name: t(`venue.spaces.${s.id}.name`),
      capacity: catalog.capacityLabel(s),
      max: s.capacity.max,
      price: catalog.formatAmount(catalog.startingPrice(s), lang),
      eur: catalog.formatEur(catalog.startingPrice(s), lang),
    })),
  };
}

function eventOptions(t) {
  return EVENT_TYPES.map((id) => ({ id, label: t(`booking.eventTypes.${id}`) }));
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function formatDate(iso, lang) {
  if (!DATE_RE.test(iso || '')) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCMonth() !== m - 1) return '';
  return new Intl.DateTimeFormat({ fr: 'fr-FR', en: 'en-GB', de: 'de-DE', es: 'es-ES' }[lang] || 'fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(dt);
}

/**
 * Proposition du simulateur. Renvoie null si la saisie est incomplète.
 * `query` : { event, guests, date } (chaînes brutes, ex. req.query).
 */
function estimate(t, lang, query) {
  const guests = parseInt(query.guests, 10);
  if (!Number.isFinite(guests) || guests < 1 || guests > 2000) return null;
  const event = EVENT_TYPES.includes(query.event) ? query.event : 'other';
  const dateLabel = formatDate(query.date, lang);
  const data = simulatorData(t, lang);
  const fitting = catalog.spacesFor(guests).map((s) => data.spaces.find((d) => d.id === s.id));
  const vars = {
    event: t(`booking.eventTypes.${event}`).toLowerCase(),
    guests,
    date: dateLabel ? t('home.simulator.messageDate', { date: dateLabel }) : '',
  };
  if (!fitting.length) {
    return { guests, event, date: query.date, best: null, other: null, url: whatsappUrl(t('home.simulator.messageTooMany', vars)) };
  }
  const [best, other] = fitting;
  return {
    guests, event, date: query.date, best, other: other || null,
    url: whatsappUrl(t('home.simulator.message', { ...vars, space: best.name, price: best.price })),
  };
}

const SLOTS = ['morning', 'afternoon', 'evening'];

function visitUrl(t, lang, query) {
  const dateLabel = formatDate(query.date, lang);
  const slot = SLOTS.includes(query.slot) ? query.slot : 'afternoon';
  if (!dateLabel) return whatsappUrl(t('home.visit.messageNoDate'));
  return whatsappUrl(t('home.visit.message', { date: dateLabel, slot: t(`home.visit.slots.${slot}`).toLowerCase() }));
}

function assistantData(t, lang) {
  const vars = facts(t, lang);
  const answers = {};
  for (const [k, v] of Object.entries(t('assistant.answers'))) {
    answers[k] = v.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
  }
  return {
    topics: TOPICS,
    answers,
    fallback: t('assistant.fallback'),
    handoffLabel: t('assistant.handoff'),
    handoffMessage: t('assistant.handoffMessage'),
    whatsappBase: whatsappUrl(),
  };
}

function testimonialsData(t) {
  const entries = testimonials.ENTRIES;
  return {
    entries: entries.map((e) => ({ ...e, eventLabel: t(`booking.eventTypes.${e.event}`) })),
    filters: testimonials.eventsPresent(entries).map((id) => ({ id, label: t(`booking.eventTypes.${id}`) })),
  };
}

module.exports = { TOPICS, SLOTS, facts, faq, simulatorData, eventOptions, estimate, visitUrl, assistantData, testimonialsData, formatDate };
