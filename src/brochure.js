'use strict';

/**
 * Brochure PDF générée à partir des données réelles du site (catalogue,
 * coordonnées, traductions). Aucune valeur n'y est saisie à la main : un prix
 * modifié dans src/catalog.js change aussi la brochure.
 */

const path = require('path');
const PDFDocument = require('pdfkit');
const catalog = require('./catalog');
const { BUSINESS } = require('./business');
const config = require('./config');

const ROOT = path.join(__dirname, '..');
const IMG = {
  logo: path.join(ROOT, 'public/images/logo-480.png'),
  hall: path.join(ROOT, 'assets/brochure/hall.jpg'),
  first: path.join(ROOT, 'assets/brochure/first.jpg'),
  table: path.join(ROOT, 'assets/brochure/table.jpg'),
};

const C = { ink: '#1e1d1b', muted: '#5f605f', brand: '#b3242a', leaf: '#23733f', line: '#e6e1d8', soft: '#f6f1e7' };

// Les polices standard du PDF ne connaissent pas l'espace fine insécable.
const pdfText = (s) => String(s).replace(/ /g, ' ');

function build(t, lang) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 0, info: { Title: `${t('meta.siteName')} · ${t('brochure.spacesTitle')}`, Author: 'ELIM Salle des Fêtes' } });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const W = doc.page.width; // 595
    const H = doc.page.height; // 842
    const M = 48;

    // ---- Page 1 : couverture ----
    doc.image(IMG.hall, 0, 0, { cover: [W, 520], align: 'center', valign: 'center' });
    doc.rect(0, 520, W, H - 520).fill('#ffffff');
    doc.image(IMG.logo, M, 548, { fit: [120, 60] });
    doc.fillColor(C.ink).font('Helvetica-Bold').fontSize(26)
      .text(pdfText(t('home.hero.title')), M, 625, { width: W - 2 * M });
    doc.moveDown(0.4).font('Helvetica').fontSize(12.5).fillColor(C.muted)
      .text(pdfText(t('home.hero.subtitle')), { width: W - 2 * M, lineGap: 3 });
    doc.font('Helvetica').fontSize(10.5).fillColor(C.ink)
      .text(pdfText(t('contact.address.value')), M, 760, { width: W - 2 * M });
    doc.fillColor(C.brand).font('Helvetica-Bold')
      .text(pdfText(`WhatsApp ${BUSINESS.whatsappDisplay}  ·  ${config.siteUrl.replace(/^https?:\/\//, '')}`), { width: W - 2 * M });

    // ---- Page 2 : espaces, prestations, conditions ----
    doc.addPage({ size: 'A4', margin: 0 });
    doc.fillColor(C.ink).font('Helvetica-Bold').fontSize(20).text(pdfText(t('brochure.spacesTitle')), M, M);
    let y = M + 40;
    const photos = { ground: IMG.hall, first: IMG.first, esplanade: null };

    for (const space of catalog.SPACES) {
      const name = t(`venue.spaces.${space.id}.name`);
      const setting = space.outdoor ? t('brochure.outdoor') : t('brochure.airConditioned');
      const boxH = 150;
      doc.roundedRect(M, y, W - 2 * M, boxH, 10).fill(C.soft);
      const textX = photos[space.id] ? M + 190 : M + 18;
      if (photos[space.id]) {
        doc.save().roundedRect(M + 12, y + 12, 166, boxH - 24, 8).clip();
        doc.image(photos[space.id], M + 12, y + 12, { cover: [166, boxH - 24], align: 'center', valign: 'center' });
        doc.restore();
      }
      const tw = W - M - textX - 18;
      doc.fillColor(C.ink).font('Helvetica-Bold').fontSize(14).text(pdfText(name), textX, y + 16, { width: tw });
      doc.font('Helvetica').fontSize(10.5).fillColor(C.muted)
        .text(pdfText(`${catalog.capacityLabel(space)} ${t('brochure.guests')} · ${setting}`), { width: tw });
      doc.moveDown(0.5);
      for (const f of space.formulas) {
        const incl = f.inclusions.map((k) => t(`venue.inclusions.${k}`)).join(', ');
        doc.font('Helvetica-Bold').fontSize(10.5).fillColor(C.brand)
          .text(pdfText(`${t(`venue.formulas.${f.id}`)} · ${t('venue.labels.from')} ${catalog.formatAmount(f.price, lang)} (${catalog.formatEur(f.price, lang)})`), { width: tw });
        doc.font('Helvetica').fontSize(9.5).fillColor(C.ink).text(pdfText(`${t('brochure.includes')} : ${incl}`.replace(' :', lang === 'fr' ? ' :' : ':')), { width: tw, lineGap: 1 });
        doc.moveDown(0.3);
      }
      const rows = [];
      if (space.sheet.area) rows.push(t('venue.sheet.areaUnit', { value: space.sheet.area }));
      for (const k of ['banquet', 'cocktail', 'theatre']) {
        if (space.sheet.layouts[k]) rows.push(`${t(`venue.sheet.${k}`)} ${t('venue.sheet.guests', { value: space.sheet.layouts[k] })}`);
      }
      if (rows.length) doc.font('Helvetica').fontSize(9.5).fillColor(C.muted).text(pdfText(rows.join(' · ')), { width: tw });
      y += boxH + 14;
    }

    doc.font('Helvetica').fontSize(10).fillColor(C.ink)
      .text(pdfText(t('venue.conditions.duration', { hours: catalog.CONDITIONS.standardHours })), M, y + 4, { width: W - 2 * M })
      .text(pdfText(t('venue.conditions.extraHour', { price: catalog.formatAmount(catalog.CONDITIONS.extraHourPrice, lang) })), { width: W - 2 * M })
      .fillColor(C.muted).text(pdfText(t('venue.priceNote.short')), { width: W - 2 * M });

    // Bloc contact
    const cy = H - 150;
    doc.rect(0, cy, W, 150).fill(C.ink);
    doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(15).text(pdfText(t('brochure.contactTitle')), M, cy + 24);
    doc.font('Helvetica').fontSize(10.5).fillColor('#ece7de')
      .text(pdfText(`WhatsApp : ${BUSINESS.whatsappDisplay}`.replace(' :', lang === 'fr' ? ' :' : ':')), M, cy + 52)
      .text(pdfText(`${t('contact.phones.title')} : ${BUSINESS.phones.primary.display} · ${BUSINESS.phones.secondary.display}`.replace(' :', lang === 'fr' ? ' :' : ':')))
      .text(pdfText(`${BUSINESS.email} · facebook.com/elimsalles`))
      .text(pdfText(t('contact.address.value')));
    const today = new Intl.DateTimeFormat({ fr: 'fr-FR', en: 'en-GB', de: 'de-DE', es: 'es-ES' }[lang] || 'fr-FR', { dateStyle: 'long' }).format(new Date());
    doc.fontSize(8).fillColor('#a9aaa8').text(pdfText(t('brochure.generated', { date: today })), M, H - 26, { width: W - 2 * M });

    doc.end();
  });
}

// Cache par langue et par jour (la date imprimée change chaque jour).
const cache = new Map();
async function brochure(t, lang) {
  const key = `${lang}:${new Date().toISOString().slice(0, 10)}`;
  if (!cache.has(key)) {
    cache.clear();
    cache.set(key, build(t, lang));
  }
  return cache.get(key);
}

module.exports = { brochure, build };
