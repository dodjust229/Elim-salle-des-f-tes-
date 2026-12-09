'use strict';

/**
 * Rendu des images responsives à partir de public/images/manifest.json
 * (généré par scripts/build-images.js à partir de src/media.js).
 */

const fs = require('fs');
const path = require('path');

const MANIFEST_PATH = path.join(__dirname, '..', 'public', 'images', 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function get(id) {
  return manifest.photos[id] || null;
}

function has(id) {
  return Boolean(get(id));
}

/** URL de la plus grande variante (ou de la largeur la plus proche de `width`). */
function src(id, width) {
  const asset = get(id);
  if (!asset) return '';
  const widths = asset.widths;
  let w = widths[widths.length - 1];
  if (width) w = widths.find((x) => x >= width) || w;
  return `/images/${id}-${w}.webp`;
}

function srcset(id) {
  const asset = get(id);
  if (!asset) return '';
  return asset.widths.map((w) => `/images/${id}-${w}.webp ${w}w`).join(', ');
}

/**
 * <picture> responsive.
 * opts : alt, sizes, priority, className, imgClass, ratio ("4/3"…)
 */
function picture(id, opts = {}) {
  const asset = get(id);
  if (!asset) return '';
  const alt = escapeAttr(opts.alt || '');
  const sizes = escapeAttr(opts.sizes || '100vw');
  const className = opts.className ? ` class="${escapeAttr(opts.className)}"` : '';
  const imgClass = opts.imgClass ? ` class="${escapeAttr(opts.imgClass)}"` : '';
  const loading = opts.priority ? 'eager' : 'lazy';
  const priority = opts.priority ? ' fetchpriority="high"' : '';
  const fallback = src(id, 960);
  return `<picture${className}><img src="${fallback}" srcset="${srcset(id)}" sizes="${sizes}" alt="${alt}" width="${asset.width}" height="${asset.height}" loading="${loading}" decoding="async"${priority}${imgClass}></picture>`;
}

/** Logo détouré (WebP + repli PNG). variant : "logo" | "logoMark". */
function logo(variant, opts = {}) {
  const asset = manifest.brand[variant];
  if (!asset) return '';
  const id = variant === 'logoMark' ? 'logo-mark' : 'logo';
  const [w1, w2] = asset.widths;
  const alt = escapeAttr(opts.alt || '');
  const imgClass = opts.imgClass ? ` class="${escapeAttr(opts.imgClass)}"` : '';
  const loading = opts.priority ? 'eager' : 'lazy';
  return `<picture><source type="image/webp" srcset="/images/${id}-${w1}.webp 1x, /images/${id}-${w2}.webp 2x"><img src="/images/${id}-${w1}.png" srcset="/images/${id}-${w2}.png 2x" alt="${alt}" width="${asset.width}" height="${asset.height}" loading="${loading}" decoding="async"${imgClass}></picture>`;
}

const og = manifest.og ? { url: `/images/${manifest.og.file}`, width: manifest.og.width, height: manifest.og.height } : null;

module.exports = { manifest, get, has, src, srcset, picture, logo, og };
