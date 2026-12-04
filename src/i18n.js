'use strict';

const fs = require('fs');
const path = require('path');
const config = require('./config');

const SUPPORTED = ['fr', 'en', 'de', 'es'];
const DEFAULT_LANG = 'fr';

const dictionaries = {};
for (const code of SUPPORTED) {
  const file = path.join(config.paths.locales, `${code}.json`);
  dictionaries[code] = JSON.parse(fs.readFileSync(file, 'utf8'));
}

/**
 * Récupère une valeur imbriquée via une clé pointée ("home.hero.title").
 */
function lookup(dict, key) {
  return key.split('.').reduce((acc, part) => {
    if (acc && Object.prototype.hasOwnProperty.call(acc, part)) return acc[part];
    return undefined;
  }, dict);
}

/**
 * Traduit une clé pour une langue donnée, avec repli sur le français.
 * Supporte l'interpolation {var}.
 */
function translate(lang, key, vars) {
  const dict = dictionaries[lang] || dictionaries[DEFAULT_LANG];
  let value = lookup(dict, key);
  if (value === undefined) value = lookup(dictionaries[DEFAULT_LANG], key);
  if (value === undefined) return key;

  if (typeof value === 'string' && vars) {
    value = value.replace(/\{(\w+)\}/g, (m, name) =>
      Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : m
    );
  }
  return value;
}

/**
 * Construit une fonction t() liée à une langue.
 */
function createTranslator(lang) {
  const l = SUPPORTED.includes(lang) ? lang : DEFAULT_LANG;
  const t = (key, vars) => translate(l, key, vars);
  t.lang = l;
  t.dict = dictionaries[l];
  return t;
}

function isSupported(lang) {
  return SUPPORTED.includes(lang);
}

/**
 * Détecte la langue préférée depuis l'en-tête Accept-Language.
 */
function detectFromHeader(header) {
  if (!header) return DEFAULT_LANG;
  const parts = header
    .split(',')
    .map((p) => {
      const [tag, q] = p.trim().split(';q=');
      return { tag: tag.split('-')[0].toLowerCase(), q: q ? parseFloat(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const p of parts) {
    if (SUPPORTED.includes(p.tag)) return p.tag;
  }
  return DEFAULT_LANG;
}

module.exports = {
  SUPPORTED,
  DEFAULT_LANG,
  dictionaries,
  translate,
  createTranslator,
  isSupported,
  detectFromHeader,
};
