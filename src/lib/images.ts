// Editors store image paths like "images/stories/derby.jpg". This maps those paths to
// build-time image metadata so Astro can resize and convert them to AVIF/WebP.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '/images/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true },
);

export const normalizePath = (path: string) => '/' + path.trim().replace(/^\/+/, '');

export function resolveImage(path: string | undefined | null): ImageMetadata | undefined {
  if (!path) return undefined;
  return files[normalizePath(path)]?.default;
}

/** Candidate widths, never larger than the original (no upscaling). */
export function widthsFor(meta: ImageMetadata, candidates: number[]): number[] {
  const ws = candidates.filter((w) => w < meta.width);
  ws.push(Math.min(meta.width, Math.max(...candidates)));
  return [...new Set(ws)].sort((a, b) => a - b);
}
