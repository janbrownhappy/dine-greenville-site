#!/usr/bin/env node
// After the build, delete image files in dist/_astro that no page, stylesheet or feed refers to.
// (The image lookup imports every photo in images/, so Vite copies all originals; most are only
// used as the source for resized versions and are never served.)
import fs from 'node:fs';
import path from 'node:path';

const dist = 'dist';
const assets = path.join(dist, '_astro');
const IMG = /\.(jpe?g|png|webp|avif|gif)$/i;
const TEXT = /\.(html|css|xml|json|txt|js|webmanifest)$/i;

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const text = walk(dist).filter((f) => TEXT.test(f)).map((f) => fs.readFileSync(f, 'utf8')).join('\n');

let removed = 0, bytes = 0;
for (const f of fs.readdirSync(assets)) {
  if (!IMG.test(f) || text.includes(f)) continue;
  const p = path.join(assets, f);
  bytes += fs.statSync(p).size;
  fs.unlinkSync(p);
  removed++;
}
console.log(`Pruned ${removed} unused image files (${(bytes / 1e6).toFixed(1)} MB).`);
