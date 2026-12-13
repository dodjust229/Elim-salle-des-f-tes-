'use strict';

const helmet = require('helmet');
const config = require('../config');

/**
 * En-têtes de sécurité stricts.
 * - CSP : scripts, styles, polices et images servis uniquement par le site ;
 *   aucun script ni style en ligne (les données JSON-LD ne sont pas exécutées).
 * - form-action autorise WhatsApp : la demande validée est redirigée vers
 *   wa.me (puis api.whatsapp.com), et Chrome applique form-action aux redirections.
 * - HSTS activé en production.
 */
function securityHeaders() {
  const cspDirectives = {
    defaultSrc: ["'self'"],
    baseUri: ["'self'"],
    scriptSrc: ["'self'"],
    styleSrc: ["'self'"],
    imgSrc: ["'self'", 'data:'],
    fontSrc: ["'self'"],
    connectSrc: ["'self'"],
    formAction: ["'self'", 'https://wa.me', 'https://api.whatsapp.com'],
    manifestSrc: ["'self'"],
    // Carte Google intégrée (note et avis affichés en direct par Google).
    frameSrc: ['https://www.google.com', 'https://maps.google.com'],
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
