'use strict';

// Les originaux sont déjà versionnés dans assets/originals/ du dépôt.
// On les sert directement pour éviter une étape de build d'images ou une dépendance à sharp.
const ASSETS = {
  logo: { file: 'preview (7).webp', width: 1120, height: 1071 },
  // Recadrage dérivé du logo (zone « Elim · Salle des fêtes · Cotonou ») : l'original reste intact.
  'logo-crop': { file: 'elim-logo.webp', url: '/images/elim-logo.webp', width: 640, height: 439 },
  'facade-cour': { file: 'preview (6).webp', width: 1333, height: 896 },
  'facade-enseigne': { file: 'preview (8).webp', width: 896, height: 1344 },
  'facade-entree': { file: 'preview (1).webp', width: 864, height: 1400 },
  'salle-blanc-or': { file: 'preview (5).webp', width: 1008, height: 1198 },
  'salle-bleu-blanc': { file: 'preview (2).webp', width: 1471, height: 812 },
  'salle-rose-bleu-ciel': { file: 'preview (3).webp', width: 1372, height: 880 },
  'table-honneur-argent-or': { file: 'preview (4).webp', width: 1363, height: 896 },
};

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function get(id) { return ASSETS[id] || null; }
function has(id) { return Boolean(ASSETS[id]); }
function src(id) {
  const asset = get(id);
  return asset ? (asset.url || `/venue-images/${encodeURIComponent(asset.file)}`) : '';
}
function srcset(id) {
  const asset = get(id);
  return asset ? `${src(id)} ${asset.width}w` : '';
}
function picture(id, opts = {}) {
  const asset = get(id);
  if (!asset) return '';
  const alt = escapeAttr(opts.alt || '');
  const className = opts.className ? ` class="${escapeAttr(opts.className)}"` : '';
  const imgClass = opts.imgClass ? ` class="${escapeAttr(opts.imgClass)}"` : '';
  const loading = opts.priority ? 'eager' : 'lazy';
  const priority = opts.priority ? ' fetchpriority="high"' : '';
  return `<picture${className}><img src="${src(id)}" alt="${alt}" width="${asset.width}" height="${asset.height}" loading="${loading}" decoding="async"${priority}${imgClass}></picture>`;
}

module.exports = { manifest: ASSETS, get, has, srcset, picture, src };
