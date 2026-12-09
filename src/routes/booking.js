'use strict';

const express = require('express');
const config = require('../config');
const i18n = require('../i18n');
const { formLimiter } = require('../middleware/rateLimit');
const { validateReservation, EVENT_TYPES, SPACE_CHOICES } = require('../validation');
const { whatsappUrl } = require('../business');

const router = express.Router();
const MIN_FILL_MS = 3000;

function alternates() {
  const list = i18n.SUPPORTED.map((code) => ({ lang: code, href: `${config.siteUrl}/${code}/booking` }));
  list.push({ lang: 'x-default', href: `${config.siteUrl}/${i18n.DEFAULT_LANG}/booking` });
  return list;
}

function renderBooking(req, res, { status = 200, errors = {}, values = {}, success = false, formError = null }) {
  const lang = req.lang || i18n.DEFAULT_LANG;
  const t = i18n.createTranslator(lang);
  // Formulaire contenant un jeton CSRF : ne pas mettre en cache.
  res.set('Cache-Control', 'no-store');
  res.status(status).render('pages/booking', {
    t,
    lang,
    page: 'booking',
    meta: {
      title: t('booking.metaTitle'),
      description: t('booking.metaDescription'),
      canonical: `${config.siteUrl}/${lang}/booking`,
      alternates: alternates(),
      noindex: status !== 200,
    },
    eventTypes: EVENT_TYPES,
    spaceChoices: SPACE_CHOICES,
    today: new Date().toISOString().slice(0, 10),
    errors,
    values,
    success,
    formError,
    formRenderedAt: Date.now(),
  });
}

router.get('/:lang/booking', (req, res, next) => {
  if (!i18n.isSupported(req.params.lang)) return next();
  req.lang = req.params.lang;
  // Préremplissage depuis le catalogue ou les cartes événementielles (?space=…&event=…).
  const values = {};
  if (SPACE_CHOICES.includes(req.query.space)) values.space = req.query.space;
  if (EVENT_TYPES.includes(req.query.event)) values.event_type = req.query.event;
  return renderBooking(req, res, { values });
});

router.post('/:lang/booking', formLimiter, (req, res) => {
  const lang = i18n.isSupported(req.params.lang) ? req.params.lang : i18n.DEFAULT_LANG;
  req.lang = lang;
  const t = i18n.createTranslator(lang);
  const body = req.body || {};

  // Pot de miel rempli : réponse neutre, rien n'est transmis.
  if (body.website && String(body.website).trim() !== '') {
    return renderBooking(req, res, { success: true });
  }

  const renderedAt = Number(body.form_rendered_at);
  if (!Number.isFinite(renderedAt) || Date.now() - renderedAt < MIN_FILL_MS) {
    return renderBooking(req, res, { status: 400, formError: t('booking.errors.generic'), values: body });
  }

  const { valid, errors, data } = validateReservation(body);
  if (!valid) {
    return renderBooking(req, res, { status: 422, errors, values: body, formError: t('booking.errors.generic') });
  }

  // Aucun stockage côté site : le visiteur relit puis envoie lui-même sa demande dans WhatsApp.
  const lines = [
    t('booking.whatsappIntro'),
    '',
    `${t('booking.form.name')}: ${data.name}`,
    `${t('booking.form.phone')}: ${data.phone}`,
    `${t('booking.form.email')}: ${data.email || '—'}`,
    `${t('booking.form.eventType')}: ${t(`booking.eventTypes.${data.event_type}`)}`,
    `${t('booking.form.eventDate')}: ${data.event_date}`,
    `${t('booking.form.space')}: ${data.space ? t(`booking.spaces.${data.space}`) : '—'}`,
    `${t('booking.form.guestCount')}: ${data.guest_count}`,
    `${t('booking.form.message')}: ${data.message || '—'}`,
    '',
    t('booking.whatsappFooter'),
  ];

  return res.redirect(303, whatsappUrl(lines.join('\n')));
});

module.exports = router;
