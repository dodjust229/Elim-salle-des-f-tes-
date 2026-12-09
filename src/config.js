'use strict';

require('dotenv').config();

const path = require('path');

function bool(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

function int(value, fallback) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : fallback;
}

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProd = NODE_ENV === 'production';
const DEFAULT_PROD_URL = 'https://elim-salles-des-fetes.onrender.com';

const config = {
  env: NODE_ENV,
  isProd,
  port: int(process.env.PORT, 3000),
  // Repli sur l'URL publique actuelle si SITE_URL n'est pas défini en production.
  siteUrl: (process.env.SITE_URL || (isProd ? DEFAULT_PROD_URL : 'http://localhost:3000')).replace(/\/+$/, ''),
  trustProxy: bool(process.env.TRUST_PROXY, isProd),

  rateLimit: {
    windowMs: int(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    max: int(process.env.RATE_LIMIT_MAX, 600),
    formMax: int(process.env.FORM_RATE_LIMIT_MAX, 10),
  },

  paths: {
    root: path.join(__dirname, '..'),
    views: path.join(__dirname, 'views'),
    public: path.join(__dirname, '..', 'public'),
    locales: path.join(__dirname, '..', 'locales'),
  },
};

// Le formulaire transmet les demandes via WhatsApp : aucune base de données ni SMTP requis.

// Validation de la configuration au démarrage.
const problems = [];
let parsedUrl = null;
try {
  parsedUrl = new URL(config.siteUrl);
} catch (e) {
  problems.push(`SITE_URL invalide : « ${config.siteUrl} »`);
}
if (isProd && parsedUrl && parsedUrl.protocol !== 'https:') problems.push('SITE_URL doit utiliser https en production');
if (isProd && !process.env.SITE_URL) console.warn(`[config] SITE_URL non défini : utilisation de ${DEFAULT_PROD_URL}`);
if (config.port <= 0 || config.port > 65535) problems.push(`PORT invalide : ${config.port}`);
if (problems.length) {
  // Une URL canonique erronée dégraderait le référencement : on refuse de démarrer.
  throw new Error(`Configuration invalide :\n- ${problems.join('\n- ')}`);
}

module.exports = config;
