'use strict';

/**
 * Tests SEO techniques : métadonnées uniques, canonicals, hreflang,
 * données structurées, sitemap et robots.txt.
 *
 * Lancer : npm test
 */

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');

const SITE = 'https://elimevents.com';
process.env.NODE_ENV = 'test';
process.env.SITE_URL = SITE;

const { createApp } = require('../src/app');

const LANGS = ['fr', 'en', 'de', 'es'];
const PAGES = ['', 'venue', 'events', 'decorations', 'gallery', 'about', 'booking', 'contact', 'legal', 'privacy'];

let server;
let baseUrl;

function get(path) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
    http
      .get({ hostname: url.hostname, port: url.port, path: url.pathname }, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
      })
      .on('error', reject);
  });
}

function decode(s) {
  return s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
}

function meta(body) {
  return {
    title: decode((body.match(/<title>([^<]*)<\/title>/) || [])[1] || ''),
    description: decode((body.match(/<meta name="description" content="([^"]*)"/) || [])[1] || ''),
    robots: (body.match(/<meta name="robots" content="([^"]*)"/) || [])[1] || '',
    canonical: (body.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] || '',
    alternates: [...body.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]),
    jsonLd: [...body.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])),
  };
}

const pages = {};

before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
  for (const lang of LANGS) {
    for (const p of PAGES) {
      const res = await get(`/${lang}/${p}`);
      assert.strictEqual(res.status, 200, `/${lang}/${p}`);
      pages[`/${lang}/${p}`] = meta(res.body);
    }
  }
});

after(() => {
  if (server) server.close();
});

test('Titres et descriptions : présents, de longueur adaptée et tous différents', () => {
  const titles = new Map();
  const descriptions = new Map();
  for (const [path, m] of Object.entries(pages)) {
    assert.ok(m.title.length >= 20 && m.title.length <= 60, `${path} : titre de ${m.title.length} caractères`);
    assert.ok(
      m.description.length >= 110 && m.description.length <= 160,
      `${path} : description de ${m.description.length} caractères`
    );
    assert.ok(!titles.has(m.title), `titre dupliqué : ${path} et ${titles.get(m.title)}`);
    assert.ok(!descriptions.has(m.description), `description dupliquée : ${path} et ${descriptions.get(m.description)}`);
    titles.set(m.title, path);
    descriptions.set(m.description, path);
  }
});

test('Pages publiques indexables avec canonical HTTPS auto-référente', () => {
  for (const [path, m] of Object.entries(pages)) {
    assert.match(m.robots, /^index, follow/, `${path} doit être indexable`);
    assert.strictEqual(m.canonical, `${SITE}${path}`, `${path} : canonical`);
  }
});

test('hreflang : 4 langues + x-default, réciproques sur toutes les pages', () => {
  for (const lang of LANGS) {
    for (const p of PAGES) {
      const path = `/${lang}/${p}`;
      const expected = [...LANGS.map((code) => [code, `${SITE}/${code}/${p}`]), ['x-default', `${SITE}/fr/${p}`]];
      assert.deepStrictEqual(pages[path].alternates, expected, `${path} : hreflang`);
    }
  }
});

test('Données structurées : EventVenue/LocalBusiness officiel, identique dans les 4 langues', () => {
  let reference = null;
  for (const lang of LANGS) {
    for (const p of ['', 'contact']) {
      const graphs = pages[`/${lang}/${p}`].jsonLd;
      assert.strictEqual(graphs.length, 1, `/${lang}/${p} : un bloc JSON-LD attendu`);
      const venue = graphs[0]['@graph'].find((n) => n['@id'] === `${SITE}/#venue`);
      assert.ok(venue, `/${lang}/${p} : nœud #venue manquant`);
      assert.deepStrictEqual(venue['@type'], ['EventVenue', 'LocalBusiness']);
      assert.strictEqual(venue.name, 'Elim salle des fêtes');
      assert.strictEqual(venue.url, `${SITE}/fr/`);
      assert.deepStrictEqual(venue.address, {
        '@type': 'PostalAddress',
        streetAddress: 'Rue 1140A',
        addressLocality: 'Cotonou',
        addressCountry: 'BJ',
      });
      assert.ok(venue.description && venue.description.length > 50);
      const { description, ...rest } = venue;
      if (!reference) reference = rest;
      assert.deepStrictEqual(rest, reference, `/${lang}/${p} : données différentes des autres langues`);
      for (const url of [...venue.image, venue.logo]) assert.ok(url.startsWith(`${SITE}/`), url);
    }
  }
});

test('Images référencées par les données structurées disponibles', async () => {
  const venue = pages['/fr/'].jsonLd[0]['@graph'][0];
  for (const url of [...venue.image, venue.logo]) {
    const res = await get(url.replace(SITE, ''));
    assert.strictEqual(res.status, 200, url);
  }
});

test('sitemap.xml : exactement les URL canoniques indexables, en HTTPS', async () => {
  const res = await get('/sitemap.xml');
  assert.strictEqual(res.status, 200);
  assert.match(res.headers['content-type'], /application\/xml/);
  const locs = [...res.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const canonicals = Object.values(pages).map((m) => m.canonical);
  assert.deepStrictEqual([...locs].sort(), [...canonicals].sort());
  assert.ok(locs.every((u) => u.startsWith(`${SITE}/`)));
  assert.strictEqual(new Set(locs).size, locs.length, 'URL dupliquée dans le sitemap');
  assert.doesNotMatch(res.body, /onrender|localhost/i);
  assert.doesNotMatch(res.body, /href="http:\/\//, 'hreflang du sitemap en HTTPS');
});

test('robots.txt : exploration autorisée et sitemap déclaré', async () => {
  const res = await get('/robots.txt');
  assert.strictEqual(res.status, 200);
  assert.match(res.headers['content-type'], /text\/plain/);
  assert.match(res.body, /^User-agent: \*$/m);
  assert.match(res.body, /^Allow: \/$/m);
  assert.doesNotMatch(res.body, /^Disallow: \/(assets|images|fonts)?\s*$/m);
  assert.match(res.body, new RegExp(`^Sitemap: ${SITE}/sitemap.xml$`, 'm'));
});

test('Pages non publiques exclues de l’indexation', async () => {
  const res = await get('/fr/page-inexistante');
  assert.strictEqual(res.status, 404);
  assert.match(res.body, /<meta name="robots" content="noindex/);
});
