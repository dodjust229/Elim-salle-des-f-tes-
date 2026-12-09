#!/usr/bin/env node
'use strict';

/**
 * Génère les images web du site à partir des originaux (voir src/media.js).
 *
 *   npm run images:build
 *
 * - Recadrage éventuel (suppression des filigranes), orientation EXIF corrigée.
 * - Dérivés WebP 480 / 960 / 1600 px de large (sans agrandissement).
 * - Logo détouré en WebP et PNG (repli), image Open Graph 1200 × 630.
 * - Écrit public/images/manifest.json (dimensions réelles), lu par src/images.js.
 *
 * Les fichiers produits sont versionnés : le serveur n'a besoin ni de sharp ni
 * d'étape de build au déploiement.
 */

const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const { PHOTOS, BRAND, OG_IMAGE } = require('../src/media');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'public', 'images');
const WIDTHS = [480, 960, 1600];
const QUALITY = 74;

async function load(entry) {
  const input = sharp(path.join(ROOT, entry.source)).rotate();
  const meta = await sharp(await input.clone().toBuffer()).metadata();
  if (!entry.crop) return { pipeline: input, width: meta.width, height: meta.height };
  const [l, t, r, b] = entry.crop;
  const left = Math.round(meta.width * l);
  const top = Math.round(meta.height * t);
  const width = Math.round(meta.width * r) - left;
  const height = Math.round(meta.height * b) - top;
  return { pipeline: input.extract({ left, top, width, height }), width, height };
}

async function buildPhoto(entry) {
  const { pipeline, width, height } = await load(entry);
  const base = await pipeline.toBuffer();
  const widths = WIDTHS.filter((w) => w < width * 0.9);
  widths.push(Math.min(width, WIDTHS[WIDTHS.length - 1]));
  const unique = [...new Set(widths)].sort((a, b) => a - b);
  for (const w of unique) {
    await sharp(base)
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 6 })
      .toFile(path.join(OUT, `${entry.id}-${w}.webp`));
  }
  return { width, height, widths: unique };
}

async function buildLogo(entry, widths) {
  const { pipeline, width, height } = await load(entry);
  const base = await pipeline.png().toBuffer();
  for (const w of widths) {
    const resized = sharp(base).resize({ width: w, withoutEnlargement: true });
    await resized.clone().webp({ quality: 90, alphaQuality: 90, effort: 6 }).toFile(path.join(OUT, `${entry.id}-${w}.webp`));
    await resized.clone().png({ compressionLevel: 9, palette: true }).toFile(path.join(OUT, `${entry.id}-${w}.png`));
  }
  return { width, height, widths };
}

async function main() {
  await fs.mkdir(OUT, { recursive: true });
  for (const f of await fs.readdir(OUT)) {
    if (/\.(webp|png|jpg|avif)$/.test(f)) await fs.unlink(path.join(OUT, f));
  }

  const manifest = { photos: {}, brand: {}, og: null };
  for (const entry of PHOTOS) {
    manifest.photos[entry.id] = await buildPhoto(entry);
    process.stdout.write(`✓ ${entry.id}\n`);
  }
  manifest.brand.logo = await buildLogo(BRAND.logo, [240, 480]);
  manifest.brand.logoMark = await buildLogo(BRAND.logoMark, [96, 192]);

  const og = await load(OG_IMAGE);
  await og.pipeline
    .resize({ width: OG_IMAGE.width, height: OG_IMAGE.height, fit: 'cover', position: 'attention' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(OUT, `${OG_IMAGE.id}.jpg`));
  manifest.og = { file: `${OG_IMAGE.id}.jpg`, width: OG_IMAGE.width, height: OG_IMAGE.height };

  await fs.writeFile(path.join(OUT, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  const files = await fs.readdir(OUT);
  let total = 0;
  for (const f of files) total += (await fs.stat(path.join(OUT, f))).size;
  console.log(`${files.length} fichiers, ${(total / 1024 / 1024).toFixed(2)} Mo au total`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
