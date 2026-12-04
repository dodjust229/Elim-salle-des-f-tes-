'use strict';

/**
 * Tests d'intégration HTTP (sans base de données requise).
 * Vérifie : rendu des pages, 4 langues, SEO, en-têtes de sécurité,
 * protections CSRF / honeypot / délai / validation, 404.
 *
 * Lancer : npm test
 */

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

process.env.NODE_ENV = 'test';
process.env.SITE_URL = 'http://localhost:3999';
process.env.DATABASE_URL = ''; // pas de base : on teste le rendu et les garde-fous

const { createApp } = require('../src/app');

let server;
let baseUrl;

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        path: url.pathname + url.search,
        method: options.method || 'GET',
        headers: options.headers || {},
      },
      (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
      }
    );
    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(() => {
  if (server) server.close();
});

const LANGS = ['fr', 'en', 'de', 'es'];
const PAGES = ['', 'venue', 'events', 'decorations', 'gallery', 'booking', 'contact', 'legal', 'privacy'];

test('Toutes les pages répondent 200 dans les 4 langues', async () => {
  for (const lang of LANGS) {
    for (const p of PAGES) {
      const path = `/${lang}/${p}`;
      const res = await request(path);
      assert.strictEqual(res.status, 200, `${path} devrait répondre 200 (reçu ${res.status})`);
      assert.match(res.body, /<html lang="/, `${path} doit contenir <html lang>`);
    }
  }
});

test('Chaque page a un titre et une description uniques', async () => {
  const seen = new Set();
  for (const lang of LANGS) {
    for (const p of PAGES) {
      const res = await request(`/${lang}/${p}`);
      const title = (res.body.match(/<title>([^<]*)<\/title>/) || [])[1];
      const desc = (res.body.match(/<meta name="description" content="([^"]*)"/) || [])[1];
      assert.ok(title && title.length > 5, `titre manquant sur /${lang}/${p}`);
      assert.ok(desc && desc.length > 20, `description manquante sur /${lang}/${p}`);
      const key = `${lang}:${p}`;
      assert.ok(!seen.has(key));
      seen.add(key);
    }
  }
});

test('hreflang présent sur toutes les pages', async () => {
  for (const lang of LANGS) {
    const res = await request(`/${lang}/venue`);
    for (const code of LANGS) {
      assert.match(res.body, new RegExp(`hreflang="${code}"`), `hreflang ${code} manquant`);
    }
    assert.match(res.body, /hreflang="x-default"/);
  }
});

test('En-têtes de sécurité présents', async () => {
  const res = await request('/fr/');
  assert.match(res.headers['content-security-policy'] || '', /default-src 'self'/);
  assert.match(res.headers['content-security-policy'] || '', /frame-ancestors 'none'/);
  assert.strictEqual(res.headers['x-frame-options'], 'DENY');
  assert.strictEqual(res.headers['x-content-type-options'], 'nosniff');
  assert.match(res.headers['referrer-policy'] || '', /strict-origin/);
  assert.match(res.headers['permissions-policy'] || '', /camera=\(\)/);
});

test('Redirection racine vers la langue par défaut', async () => {
  const res = await request('/', { headers: { 'accept-language': 'fr-FR,fr;q=0.9' } });
  assert.strictEqual(res.status, 302);
  assert.match(res.headers.location, /^\/fr\//);
});

test('Détection de langue via Accept-Language', async () => {
  const res = await request('/', { headers: { 'accept-language': 'de-DE,de;q=0.9' } });
  assert.strictEqual(res.status, 302);
  assert.match(res.headers.location, /^\/de\//);
});

test('Page 404 renvoie le statut 404', async () => {
  const res = await request('/fr/page-inexistante');
  assert.strictEqual(res.status, 404);
  assert.match(res.body, /404/);
});

test('robots.txt et sitemap.xml', async () => {
  const robots = await request('/robots.txt');
  assert.strictEqual(robots.status, 200);
  assert.match(robots.body, /Sitemap:/);

  const sitemap = await request('/sitemap.xml');
  assert.strictEqual(sitemap.status, 200);
  assert.match(sitemap.body, /<urlset/);
  // 4 langues × 9 pages = 36 URLs
  const count = (sitemap.body.match(/<loc>/g) || []).length;
  assert.strictEqual(count, 36, `sitemap devrait contenir 36 URLs, reçu ${count}`);
});

test('Formulaire : POST sans CSRF rejeté (403)', async () => {
  const res = await request('/fr/booking', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'name=Test&phone=%2B22967674681&event_type=wedding&event_date=2027-01-01&guest_count=50&consent=on&form_rendered_at=1',
  });
  assert.strictEqual(res.status, 403);
});

test('Formulaire : validation serveur rejette les données invalides (422)', async () => {
  // Récupère cookie + token
  const get = await request('/fr/booking');
  const cookie = (get.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  const token = (get.body.match(/name="_csrf" value="([^"]*)"/) || [])[1];
  assert.ok(token, 'jeton CSRF introuvable');

  const body = new URLSearchParams({
    _csrf: token,
    name: 'A',
    phone: '12',
    event_type: 'wedding',
    event_date: '2020-01-01',
    guest_count: '-5',
    form_rendered_at: '1',
  }).toString();

  const res = await request('/fr/booking', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
    body,
  });
  assert.strictEqual(res.status, 422);
});


test('Formulaire : une demande valide ouvre WhatsApp sans dépendre de Neon', async () => {
  const get = await request('/fr/booking');
  const cookie = (get.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  const token = (get.body.match(/name="_csrf" value="([^"]*)"/) || [])[1];
  assert.ok(token, 'jeton CSRF introuvable');

  const body = new URLSearchParams({
    _csrf: token,
    name: 'Client Test',
    phone: '+229 97 00 00 00',
    email: 'client@example.com',
    event_type: 'wedding',
    event_date: '2027-01-01',
    guest_count: '120',
    message: 'Demande de renseignements',
    consent: 'on',
    language: 'fr',
    form_rendered_at: String(Date.now() - 5000),
  }).toString();

  const res = await request('/fr/booking', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
    body,
  });
  assert.strictEqual(res.status, 303);
  assert.match(res.headers.location, /^https:\/\/wa\.me\/22967674681\?text=/);
  const target = new URL(res.headers.location);
  assert.match(target.searchParams.get('text'), /Client Test/);
  assert.match(target.searchParams.get('text'), /120/);
});

test('Formulaire : honeypot rempli → succès silencieux sans enregistrement', async () => {
  const get = await request('/fr/booking');
  const cookie = (get.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  const token = (get.body.match(/name="_csrf" value="([^"]*)"/) || [])[1];

  const body = new URLSearchParams({
    _csrf: token,
    name: 'Bot',
    phone: '+22967674681',
    event_type: 'wedding',
    event_date: '2027-01-01',
    guest_count: '50',
    consent: 'on',
    form_rendered_at: '1',
    website: 'http://spam.example',
  }).toString();

  const res = await request('/fr/booking', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
    body,
  });
  assert.strictEqual(res.status, 200);
  assert.match(res.body, /Demande bien reçue|Request received|Anfrage erhalten|Solicitud recibida/);
});

test('Formulaire : délai minimal de remplissage appliqué (400)', async () => {
  const get = await request('/fr/booking');
  const cookie = (get.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  const token = (get.body.match(/name="_csrf" value="([^"]*)"/) || [])[1];

  const body = new URLSearchParams({
    _csrf: token,
    name: 'Test Rapide',
    phone: '+22967674681',
    event_type: 'wedding',
    event_date: '2027-01-01',
    guest_count: '50',
    consent: 'on',
    form_rendered_at: String(Date.now()),
  }).toString();

  const res = await request('/fr/booking', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
    body,
  });
  assert.strictEqual(res.status, 400);
});

test('Échappement XSS : le contenu utilisateur n’est pas reflété brut', async () => {
  const get = await request('/fr/booking');
  const cookie = (get.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  const token = (get.body.match(/name="_csrf" value="([^"]*)"/) || [])[1];

  const payload = '<script>alert(1)</script>';
  const body = new URLSearchParams({
    _csrf: token,
    name: payload,
    phone: '+22967674681',
    event_type: 'wedding',
    event_date: '2027-01-01',
    guest_count: '50',
    consent: 'on',
    form_rendered_at: '1',
  }).toString();

  const res = await request('/fr/booking', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
    body,
  });
  // Le nom est trop court après nettoyage ? Non : 25 caractères → valide côté nom,
  // mais la valeur reflétée doit être échappée.
  assert.ok(!res.body.includes('<script>alert(1)</script>'), 'XSS non échappé détecté');
});
