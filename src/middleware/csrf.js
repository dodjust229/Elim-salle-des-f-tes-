'use strict';

const crypto = require('crypto');
const config = require('../config');

const COOKIE_NAME = 'elim_csrf';
const HEADER_NAME = 'x-csrf-token';

/**
 * Protection CSRF « double soumission » (double-submit cookie) sans état :
 * - Un jeton aléatoire est stocké dans un cookie SameSite=Strict, non HttpOnly
 *   (le JS doit pouvoir le lire pour l'inclure dans le formulaire).
 * - Le client renvoie le même jeton dans le champ `_csrf` (formulaire) ou
 *   l'en-tête `x-csrf-token` (fetch).
 * - Le serveur compare les deux en temps constant.
 *
 * Adapté à un site sans session utilisateur : aucune donnée sensible n'est
 * exposée, et le cookie SameSite=Strict bloque les requêtes cross-site.
 */
function ensureToken(req, res) {
  let token = req.cookies && req.cookies[COOKIE_NAME];
  if (!token || typeof token !== 'string' || token.length < 32) {
    token = crypto.randomBytes(32).toString('hex');
    res.cookie(COOKIE_NAME, token, {
      httpOnly: false,
      sameSite: 'strict',
      secure: config.isProd,
      maxAge: 2 * 60 * 60 * 1000, // 2 h
      path: '/',
    });
  }
  return token;
}

function timingSafeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

/**
 * Middleware : garantit un jeton disponible (res.locals.csrfToken) sur toutes
 * les requêtes GET, et vérifie le jeton sur les requêtes mutantes.
 */
function csrfProtection(req, res, next) {
  const token = ensureToken(req, res);
  res.locals.csrfToken = token;

  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();

  const sent = (req.body && req.body._csrf) || req.get(HEADER_NAME) || '';
  const cookieToken = req.cookies && req.cookies[COOKIE_NAME];

  if (!timingSafeEqual(sent, cookieToken)) {
    const err = new Error('CSRF_INVALID');
    err.status = 403;
    err.code = 'CSRF';
    return next(err);
  }
  return next();
}

module.exports = { csrfProtection, COOKIE_NAME, HEADER_NAME };
