'use strict';

/**
 * Tests unitaires de la validation serveur.
 * Lancer : npm test
 */

const { test } = require('node:test');
const assert = require('node:assert');
const { validateReservation, todayISO, isValidISODate } = require('../src/validation');

function futureDate(days = 30) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const base = () => ({
  name: 'Awa Dossou',
  phone: '+229 01 97 00 00 00',
  email: '',
  event_type: 'wedding',
  event_date: futureDate(),
  guest_count: '120',
  message: '',
  consent: 'on',
  language: 'fr',
});

test('Une demande valide passe', () => {
  const r = validateReservation(base());
  assert.strictEqual(r.valid, true, JSON.stringify(r.errors));
  assert.strictEqual(r.data.guest_count, 120);
  assert.strictEqual(r.data.email, null);
});

test('Nom trop court rejeté', () => {
  const r = validateReservation({ ...base(), name: 'A' });
  assert.strictEqual(r.valid, false);
  assert.ok(r.errors.name);
});

test('Nom trop long rejeté (>100)', () => {
  const r = validateReservation({ ...base(), name: 'x'.repeat(101) });
  assert.strictEqual(r.valid, false);
  assert.ok(r.errors.name);
});

test('Téléphone invalide rejeté', () => {
  for (const phone of ['12', 'abc', '', '+229']) {
    const r = validateReservation({ ...base(), phone });
    assert.strictEqual(r.valid, false, `devrait rejeter "${phone}"`);
    assert.ok(r.errors.phone);
  }
});

test('Téléphone international flexible accepté', () => {
  for (const phone of ['+229 01 97 00 00 00', '+2290197000000', '00229674681', '+33 6 12 34 56 78']) {
    const r = validateReservation({ ...base(), phone });
    assert.strictEqual(r.valid, true, `devrait accepter "${phone}" : ${JSON.stringify(r.errors)}`);
  }
});

test('E-mail facultatif : vide accepté, invalide rejeté', () => {
  assert.strictEqual(validateReservation({ ...base(), email: '' }).valid, true);
  assert.strictEqual(validateReservation({ ...base(), email: 'pas-un-email' }).valid, false);
  assert.strictEqual(validateReservation({ ...base(), email: 'a@b.co' }).valid, true);
});

test('Type d’événement inconnu rejeté', () => {
  const r = validateReservation({ ...base(), event_type: 'hacking' });
  assert.strictEqual(r.valid, false);
  assert.ok(r.errors.eventType);
});

test('Date passée rejetée, date future acceptée', () => {
  assert.strictEqual(validateReservation({ ...base(), event_date: '2020-01-01' }).valid, false);
  assert.strictEqual(validateReservation({ ...base(), event_date: futureDate(1) }).valid, true);
  assert.strictEqual(validateReservation({ ...base(), event_date: todayISO() }).valid, true);
});

test('Date invalide (format) rejetée', () => {
  for (const d of ['2027-13-01', '2027-02-30', '01/01/2027', '']) {
    assert.strictEqual(validateReservation({ ...base(), event_date: d }).valid, false, `devrait rejeter "${d}"`);
  }
});

test('Nombre d’invités : entier positif requis', () => {
  for (const g of ['0', '-5', '3.5', 'abc', '']) {
    assert.strictEqual(validateReservation({ ...base(), guest_count: g }).valid, false, `devrait rejeter "${g}"`);
  }
  assert.strictEqual(validateReservation({ ...base(), guest_count: '1' }).valid, true);
});

test('Message > 1000 caractères rejeté', () => {
  const r = validateReservation({ ...base(), message: 'x'.repeat(1001) });
  assert.strictEqual(r.valid, false);
  assert.ok(r.errors.message);
});

test('Consentement obligatoire', () => {
  const r = validateReservation({ ...base(), consent: undefined });
  assert.strictEqual(r.valid, false);
  assert.ok(r.errors.consent);
});

test('Langue inconnue ramenée à fr', () => {
  const r = validateReservation({ ...base(), language: 'xx' });
  assert.strictEqual(r.data.language, 'fr');
});

test('isValidISODate gère les années bissextiles', () => {
  assert.strictEqual(isValidISODate('2028-02-29'), true);
  assert.strictEqual(isValidISODate('2027-02-29'), false);
});

test('Espace : facultatif, valeurs connues acceptées, inconnues rejetées', () => {
  assert.strictEqual(validateReservation({ ...base(), space: '' }).data.space, null);
  for (const space of ['ground', 'first', 'esplanade', 'undecided']) {
    const r = validateReservation({ ...base(), space });
    assert.strictEqual(r.valid, true, space);
    assert.strictEqual(r.data.space, space);
  }
  const bad = validateReservation({ ...base(), space: 'toit' });
  assert.strictEqual(bad.valid, false);
  assert.ok(bad.errors.space);
});
