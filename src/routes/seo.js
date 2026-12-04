'use strict';

const express = require('express');
const config = require('../config');
const i18n = require('../i18n');

const router = express.Router();

const PAGE_PATHS = [
  '',
  'venue',
  'events',
  'decorations',
  'gallery',
  'booking',
  'contact',
  'legal',
  'privacy',
];

// robots.txt
router.get('/robots.txt', (req, res) => {
  res.type('text/plain');
  res.send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/',
      '',
      `Sitemap: ${config.siteUrl}/sitemap.xml`,
      '',
    ].join('\n')
  );
});

// sitemap.xml (toutes les pages × toutes les langues, avec hreflang)
router.get('/sitemap.xml', (req, res) => {
  const urls = [];
  for (const lang of i18n.SUPPORTED) {
    for (const p of PAGE_PATHS) {
      const loc = `${config.siteUrl}/${lang}/${p}`.replace(/\/$/, '/');
      const alternates = i18n.SUPPORTED.map(
        (code) =>
          `    <xhtml:link rel="alternate" hreflang="${code}" href="${`${config.siteUrl}/${code}/${p}`.replace(
            /\/$/,
            '/'
          )}"/>`
      ).join('\n');
      urls.push(
        `  <url>\n    <loc>${loc}</loc>\n${alternates}\n    <xhtml:link rel="alternate" hreflang="x-default" href="${`${config.siteUrl}/fr/${p}`.replace(
          /\/$/,
          '/'
        )}"/>\n  </url>`
      );
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>`;

  res.type('application/xml');
  res.send(xml);
});

module.exports = router;
