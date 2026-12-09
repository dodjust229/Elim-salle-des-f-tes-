'use strict';

/**
 * Validation serveur de la demande de réservation.
 * Retourne { valid, errors, data } où `data` contient les valeurs nettoyées.
 * Les chaînes sont normalisées et limitées ici avant d'être placées dans le
 * message WhatsApp ; le site n'enregistre aucune demande.
 */

const { SPACE_IDS } = require('./catalog');

const EVENT_TYPES = ['wedding', 'birthday', 'baptism', 'gala', 'conference', 'corporate', 'other'];
const LANGUAGES = ['fr', 'en', 'de', 'es'];
// Espace souhaité : facultatif ; « undecided » quand le visiteur ne sait pas encore.
const SPACE_CHOICES = [...SPACE_IDS, 'undecided'];

// Format international flexible : +, indicatif, chiffres, espaces, tirets, parenthèses.
// 7 à 20 chiffres au total.
const PHONE_RE = /^\+?[0-9][0-9\s().-]{5,24}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function cleanString(value) {
  if (typeof value !== 'string') return '';
  // Supprime les caractères de contrôle, normalise les espaces.
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
}

function todayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isValidISODate(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function validateReservation(body) {
  const errors = {};

  const name = cleanString(body.name);
  if (name.length < 2 || name.length > 100) errors.name = 'name';

  const phoneRaw = cleanString(body.phone);
  const phoneDigits = phoneRaw.replace(/[^0-9]/g, '');
  if (!PHONE_RE.test(phoneRaw) || phoneDigits.length < 7 || phoneDigits.length > 20) {
    errors.phone = 'phone';
  }

  const emailRaw = cleanString(body.email);
  let email = null;
  if (emailRaw.length > 0) {
    if (emailRaw.length > 254 || !EMAIL_RE.test(emailRaw)) errors.email = 'email';
    else email = emailRaw.toLowerCase();
  }

  const eventType = cleanString(body.event_type);
  if (!EVENT_TYPES.includes(eventType)) errors.eventType = 'eventType';

  const eventDate = cleanString(body.event_date);
  if (!isValidISODate(eventDate) || eventDate < todayISO()) errors.eventDate = 'eventDate';

  const spaceRaw = cleanString(body.space);
  let space = null;
  if (spaceRaw.length > 0) {
    if (!SPACE_CHOICES.includes(spaceRaw)) errors.space = 'space';
    else space = spaceRaw;
  }

  const guestRaw = cleanString(body.guest_count);
  const guestCount = Number(guestRaw);
  if (!/^\d+$/.test(guestRaw) || !Number.isInteger(guestCount) || guestCount <= 0 || guestCount > 100000) {
    errors.guestCount = 'guestCount';
  }

  const message = cleanString(body.message);
  if (message.length > 1000) errors.message = 'message';

  const consent = body.consent;
  if (!(consent === 'on' || consent === 'true' || consent === '1' || consent === true)) {
    errors.consent = 'consent';
  }

  const language = LANGUAGES.includes(body.language) ? body.language : 'fr';

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    errors,
    data: {
      name,
      phone: phoneRaw,
      email,
      event_type: eventType,
      event_date: eventDate,
      space,
      guest_count: guestCount,
      message: message.length ? message : null,
      language,
    },
  };
}

module.exports = { validateReservation, EVENT_TYPES, LANGUAGES, SPACE_CHOICES, todayISO, isValidISODate };
