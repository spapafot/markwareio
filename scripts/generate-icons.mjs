/**
 * Renders every raster icon from the single SVG source in public/favicon.svg.
 *
 * Uses sharp, which Astro already depends on for image optimisation — no extra
 * package is added to the project for this.
 *
 * Run: node scripts/generate-icons.mjs
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = await readFile(resolve(root, 'public/favicon.svg'));

/** @type {{ path: string, size: number, background?: string }[]} */
const targets = [
  { path: 'public/favicon-32.png', size: 32 },
  { path: 'public/favicon-96.png', size: 96 },
  // Apple ignores transparency and composites on black, so bake the amber in.
  { path: 'public/apple-touch-icon.png', size: 180, background: '#FFC107' },
  { path: 'public/icon-192.png', size: 192 },
  { path: 'public/icon-512.png', size: 512 },
  { path: 'public/brand/markware-mark.png', size: 512 },
];

for (const target of targets) {
  const out = resolve(root, target.path);
  await mkdir(dirname(out), { recursive: true });

  let pipeline = sharp(source, { density: 384 }).resize(target.size, target.size, {
    fit: 'contain',
    background: target.background ?? { r: 0, g: 0, b: 0, alpha: 0 },
  });

  if (target.background) {
    pipeline = pipeline.flatten({ background: target.background });
  }

  const buffer = await pipeline.png({ compressionLevel: 9, palette: true }).toBuffer();
  await writeFile(out, buffer);
  console.log(`${target.path.padEnd(34)} ${target.size}px  ${(buffer.length / 1024).toFixed(1)} KB`);
}

console.log('\nIcons generated.');
