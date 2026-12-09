'use strict';

const express = require('express');
const config = require('../config');
const i18n = require('../i18n');
const { PAGE_SLUGS } = require('./pages');

const router = express.Router();

const SITEMAP_PAGES = PAGE_SLUGS;

function url(lang, slug) {
  return `${config.siteUrl}/${lang}/${slug}`;
}

router.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.set('Cache-Control', 'public, max-age=86400');
  res.send(['User-agent: *', 'Allow: /', '', `Sitemap: ${config.siteUrl}/sitemap.xml`, ''].join('\n'));
});

router.get('/sitemap.xml', (req, res) => {
  const entries = [];
  for (const lang of i18n.SUPPORTED) {
    for (const slug of SITEMAP_PAGES) {
      const links = i18n.SUPPORTED.map(
        (code) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${url(code, slug)}"/>`
      );
      links.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${url(i18n.DEFAULT_LANG, slug)}"/>`);
      entries.push(`  <url>\n    <loc>${url(lang, slug)}</loc>\n${links.join('\n')}\n  </url>`);
    }
  }
  res.type('application/xml');
  res.set('Cache-Control', 'public, max-age=3600');
  res.send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`
  );
});

module.exports = router;
