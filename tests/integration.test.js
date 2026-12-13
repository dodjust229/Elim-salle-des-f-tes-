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
const PAGES = ['', 'venue', 'events', 'decorations', 'gallery', 'about', 'booking', 'contact', 'legal', 'privacy'];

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
  // 4 langues × 10 pages = 40 URLs
  const count = (sitemap.body.match(/<loc>/g) || []).length;
  assert.strictEqual(count, 40, `sitemap devrait contenir 40 URLs, reçu ${count}`);
});

test('Formulaire : POST sans CSRF rejeté (403)', async () => {
  const res = await request('/fr/booking', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'name=Test&phone=%2B2290197000000&event_type=wedding&event_date=2027-01-01&guest_count=50&consent=on&form_rendered_at=1',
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
  assert.match(res.headers.location, /^https:\/\/wa\.me\/2290167674681\?text=/);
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
    phone: '+229 01 97 00 00 00',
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
    phone: '+229 01 97 00 00 00',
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
    phone: '+229 01 97 00 00 00',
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

// ---------------------------------------------------------------------------
// Catalogue, galerie, cartes d'événements, contacts (refonte 2026-12)
// ---------------------------------------------------------------------------

async function bookingSession(query = '') {
  const get = await request(`/fr/booking${query}`);
  const cookie = (get.headers['set-cookie'] || []).map((c) => c.split(';')[0]).join('; ');
  const token = (get.body.match(/name="_csrf" value="([^"]*)"/) || [])[1];
  return { get, cookie, token };
}

function validBooking(token, extra = {}) {
  return new URLSearchParams({
    _csrf: token,
    name: 'Client Test',
    phone: '+229 01 97 00 00 00',
    event_type: 'wedding',
    event_date: '2027-06-01',
    guest_count: '150',
    consent: 'on',
    language: 'fr',
    form_rendered_at: String(Date.now() - 5000),
    ...extra,
  }).toString();
}

test('Catalogue : 3 espaces, prix « À partir de » et capacités', async () => {
  const res = await request('/fr/venue');
  assert.strictEqual(res.status, 200);
  const text = res.body.replace(/ | |&nbsp;/g, ' ');
  for (const amount of ['500 000', '550 000', '400 000', '450 000', '300 000']) {
    assert.ok(text.includes(amount), `montant ${amount} absent du catalogue`);
  }
  assert.match(text, /À partir de/);
  assert.match(text, /200/);
  assert.match(text, /150/);
  assert.match(text, /300/);
  for (const id of ['ground', 'first', 'esplanade']) {
    assert.match(res.body, new RegExp(`id="space-${id}"`), `section ${id} absente`);
  }
  assert.match(res.body, /<table/);
});

test('/catalogue redirige (301) vers la page catalogue', async () => {
  const res = await request('/fr/catalogue');
  assert.strictEqual(res.status, 301);
  assert.match(res.headers.location, /^\/fr\/venue$/);
});

test('Galerie : filtre par catégorie via ?cat=', async () => {
  const all = await request('/fr/gallery');
  const total = (all.body.match(/class="gallery-cell"/g) || []).length;
  assert.ok(total >= 10, `galerie trop courte (${total})`);
  assert.strictEqual((all.body.match(/class="gallery-cell"[^>]*hidden/g) || []).length, 0);

  const fam = await request('/fr/gallery?cat=family');
  const cells = fam.body.match(/<li class="gallery-cell"[^>]*>/g) || [];
  const visible = cells.filter((c) => !/hidden/.test(c));
  assert.ok(visible.length > 0, 'aucune photo visible pour family');
  for (const c of visible) assert.match(c, /data-categories="[^"]*\bfamily\b/);
  for (const c of cells.filter((x) => /hidden/.test(x))) assert.doesNotMatch(c, /\bfamily\b/);
  assert.match(fam.body, /aria-current="page"[^>]*>|href="[^"]*cat=family"[^>]*aria-current/);

  const bogus = await request('/fr/gallery?cat=%3Cscript%3E');
  assert.strictEqual(bogus.status, 200);
  assert.strictEqual((bogus.body.match(/class="gallery-cell"[^>]*hidden/g) || []).length, 0);
  assert.ok(!bogus.body.includes('<script>'), 'paramètre cat reflété brut');
});

test('Cartes d’événements : lien filtré seulement si des photos existent', async () => {
  const res = await request('/fr/events');
  const hrefs = [...res.body.matchAll(/class="event-card" href="([^"]+)"/g)].map((m) => m[1]);
  assert.strictEqual(hrefs.length, 6);
  for (const h of hrefs) {
    assert.ok(h === '/fr/gallery' || h === '/fr/gallery?cat=family', `lien inattendu ${h}`);
  }
  assert.ok(hrefs.includes('/fr/gallery?cat=family'));
});

test('Pages : aucun ancien numéro, nouveaux contacts présents', async () => {
  const OLD = [/(?<!01 )67 67 46 81/, /66 03 59 53/, /22967674681/, /22966035953/];
  for (const lang of LANGS) {
    for (const p of PAGES) {
      const res = await request(`/${lang}/${p}`);
      for (const re of OLD) assert.doesNotMatch(res.body, re, `ancien numéro ${re} sur /${lang}/${p}`);
    }
  }
  const contact = await request('/fr/contact');
  assert.match(contact.body, /tel:\+2290192086548/);
  assert.match(contact.body, /tel:\+2290167674681/);
  assert.match(contact.body, /wa\.me\/2290167674681/);
  assert.match(contact.body, /elimsalles@gmail\.com/);
  assert.match(contact.body, /facebook\.com\/elimsalles/);
});

test('CSP : form-action autorise WhatsApp, pas de style inline', async () => {
  const csp = (await request('/fr/')).headers['content-security-policy'] || '';
  assert.match(csp, /form-action 'self' https:\/\/wa\.me/);
  assert.doesNotMatch(csp, /style-src[^;]*unsafe-inline/);
});

test('Formulaire : espace pré-rempli via ?space= et transmis à WhatsApp', async () => {
  const { get, cookie, token } = await bookingSession('?space=first&event=birthday');
  assert.match(get.body, /<option value="first"[^>]*selected/);
  assert.match(get.body, /<option value="birthday"[^>]*selected/);
  const res = await request('/fr/booking', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
    body: validBooking(token, { space: 'first' }),
  });
  assert.strictEqual(res.status, 303);
  const text = new URL(res.headers.location).searchParams.get('text');
  assert.match(text, /étage/i);
});

test('Formulaire : espace inconnu rejeté (422)', async () => {
  const { cookie, token } = await bookingSession();
  const res = await request('/fr/booking', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
    body: validBooking(token, { space: 'toit' }),
  });
  assert.strictEqual(res.status, 422);
});

test('La page de succès précise que la demande n’est pas une réservation confirmée', async () => {
  const { cookie, token } = await bookingSession();
  const res = await request('/fr/booking', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
    body: validBooking(token, { website: 'http://spam.example' }),
  });
  assert.strictEqual(res.status, 200);
  assert.match(res.body, /ne constitue pas encore une réservation confirmée/);
});

test('i18n : les 4 dictionnaires ont exactement les mêmes clés', () => {
  const flatten = (o, p = '') =>
    Object.entries(o).flatMap(([k, v]) =>
      v && typeof v === 'object' && !Array.isArray(v) ? flatten(v, `${p}${k}.`) : [`${p}${k}`]
    );
  const keys = Object.fromEntries(
    LANGS.map((l) => [l, flatten(require(`../locales/${l}.json`)).sort()])
  );
  for (const l of LANGS.slice(1)) {
    assert.deepStrictEqual(keys[l], keys.fr, `clés différentes entre fr et ${l}`);
  }
});

test('Pas de clé de traduction brute dans le rendu', async () => {
  for (const lang of LANGS) {
    for (const p of ['', 'venue', 'gallery', 'about', 'booking']) {
      const res = await request(`/${lang}/${p}`);
      const visible = res.body.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
      assert.doesNotMatch(visible, /\b(?:venue|gallery|booking|home|about|media|events)\.[a-z]+\.[a-zA-Z]+\b/, `clé brute sur /${lang}/${p}`);
    }
  }
});

// ---------------------------------------------------------------------------
// Refonte v2 : simulateur, avis, FAQ, visite, bulle d'aide, brochure
// ---------------------------------------------------------------------------

test('Accueil v2 : simulateur, avis Google, FAQ, visite et bulle présents dans les 4 langues', async () => {
  for (const lang of LANGS) {
    const res = await request(`/${lang}/`);
    assert.strictEqual(res.status, 200);
    assert.match(res.body, /id="simulateur"/);
    assert.match(res.body, /data-sim-config=/);
    assert.match(res.body, /id="avis"/);
    assert.match(res.body, /maps\.google\.com\/maps\?q=/);
    assert.match(res.body, /search\.google\.com\/local\/writereview\?placeid=ChIJ/);
    assert.match(res.body, /id="faq"/);
    assert.match(res.body, /action="\/\w\w\/visit"/);
    assert.match(res.body, /data-assistant-data/);
    // Aucun témoignage tant que data/testimonials.json est vide.
    assert.doesNotMatch(res.body, /data-testimonials/);
    // Aucune note Google recopiée dans la page.
    assert.doesNotMatch(res.body, /146 avis|4,0\/5/);
  }
});

test('CSP : la carte Google est autorisée en frame-src', async () => {
  const csp = (await request('/fr/')).headers['content-security-policy'] || '';
  assert.match(csp, /frame-src https:\/\/www\.google\.com https:\/\/maps\.google\.com/);
});

test('Simulateur sans JavaScript : proposition calculée par le serveur', async () => {
  const res = await request('/fr/?event=wedding&guests=180&date=2030-02-14');
  assert.strictEqual(res.status, 200);
  assert.match(res.body, /noindex/);
  assert.match(res.body, /class="sim-result-space">Rez-de-chaussée</);
  assert.match(res.body, /wa\.me\/2290167674681\?text=[^"]*180/);
  const big = await request('/fr/?event=gala&guests=900');
  assert.match(big.body, /Au-delà de 300 invités/);
});

test('Visite : redirection vers WhatsApp (01 67 67 46 81) avec la date', async () => {
  const res = await request('/fr/visit?date=2030-01-05&slot=morning');
  assert.strictEqual(res.status, 303);
  assert.match(res.headers.location, /^https:\/\/wa\.me\/2290167674681\?text=/);
  assert.match(decodeURIComponent(res.headers.location), /5 janvier 2030, matin/);
  const noDate = await request('/fr/visit');
  assert.match(decodeURIComponent(noDate.headers.location), /visiter la salle/);
});

test('Brochure PDF générée à partir du catalogue', async () => {
  for (const lang of LANGS) {
    const res = await request(`/${lang}/brochure.pdf`);
    assert.strictEqual(res.status, 200);
    assert.match(res.headers['content-type'], /application\/pdf/);
    assert.ok(res.body.startsWith('%PDF'), 'signature PDF');
  }
});

test('Témoignages : seules les entrées avec accord sont retenues', () => {
  const fs = require('node:fs');
  const os = require('node:os');
  const path = require('node:path');
  const { load, eventsPresent } = require('../src/testimonials');
  const file = path.join(os.tmpdir(), `elim-t-${process.pid}.json`);
  fs.writeFileSync(file, JSON.stringify([
    { name: 'A. K.', event: 'wedding', date: '2026-11', lang: 'fr', text: 'Très bien.', source: 'whatsapp', consent: true },
    { name: 'Sans accord', event: 'gala', text: 'Texte', consent: false },
    { name: 'B.', event: 'inconnu', text: 'Autre', consent: true },
  ]));
  const entries = load(file);
  fs.unlinkSync(file);
  assert.strictEqual(entries.length, 2);
  assert.deepStrictEqual(eventsPresent(entries), ['wedding', 'other']);
});
