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

const config = {
  env: NODE_ENV,
  isProd,
  port: int(process.env.PORT, 3000),
  siteUrl: (process.env.SITE_URL || 'http://localhost:3000').replace(/\/+$/, ''),
  trustProxy: bool(process.env.TRUST_PROXY, isProd),

  rateLimit: {
    windowMs: int(process.env.RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000),
    max: int(process.env.RATE_LIMIT_MAX, 100),
    formMax: int(process.env.FORM_RATE_LIMIT_MAX, 5),
  },

  paths: {
    root: path.join(__dirname, '..'),
    views: path.join(__dirname, 'views'),
    public: path.join(__dirname, '..', 'public'),
    locales: path.join(__dirname, '..', 'locales'),
  },
};

// Le formulaire transmet les demandes via WhatsApp : aucune base de données ni SMTP requis.

module.exports = config;
