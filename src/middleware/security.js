'use strict';

const helmet = require('helmet');
const config = require('../config');

/**
 * En-têtes de sécurité stricts.
 * - CSP stricte : scripts et styles servis localement uniquement (aucun inline
 *   script ; les styles inline sont limités à ce qui est nécessaire via
 *   'unsafe-inline' pour les attributs style générés — voir note ci-dessous).
 * - HSTS activé en production.
 * - Referrer-Policy, X-Content-Type-Options, X-Frame-Options, Permissions-Policy.
 */
function securityHeaders() {
  const cspDirectives = {
    defaultSrc: ["'self'"],
    baseUri: ["'self'"],
    scriptSrc: ["'self'"],
    // Les styles sont dans des fichiers externes ; 'unsafe-inline' reste toléré
    // pour les attributs style ponctuels (barres de progression, etc.).
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", 'data:'],
    fontSrc: ["'self'"],
    connectSrc: ["'self'"],
    formAction: ["'self'"],
    frameAncestors: ["'none'"],
    objectSrc: ["'none'"],
    upgradeInsecureRequests: config.isProd ? [] : null,
  };

  // Nettoyage des directives nulles
  for (const key of Object.keys(cspDirectives)) {
    if (cspDirectives[key] === null) delete cspDirectives[key];
  }

  return helmet({
    contentSecurityPolicy: {
      useDefaults: false,
      directives: cspDirectives,
    },
    hsts: config.isProd
      ? { maxAge: 31536000, includeSubDomains: true, preload: true }
      : false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'same-origin' },
    xFrameOptions: { action: 'deny' },
    xContentTypeOptions: true,
    dnsPrefetchControl: { allow: false },
    permittedCrossDomainPolicies: { permittedPolicies: 'none' },
  });
}

/**
 * Permissions-Policy (non fourni par helmet par défaut).
 */
function permissionsPolicy(req, res, next) {
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()'
  );
  next();
}

module.exports = { securityHeaders, permissionsPolicy };
