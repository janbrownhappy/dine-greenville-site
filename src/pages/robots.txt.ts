import type { APIRoute } from 'astro';
import { isPreview } from '../lib/env';

// Search and AI crawlers named in the brief are listed explicitly so the intent is clear.
// Cloudflare's own bot settings (AI Crawl Control / "Block AI bots") can override this file.
const BOTS = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'GPTBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'];

export const GET: APIRoute = ({ site }) => {
  const base = site!.href.replace(/\/$/, '');
  const body = isPreview
    ? '# Preview site: keep everything out of search engines.\nUser-agent: *\nDisallow: /\n'
    : `${BOTS.map((b) => `User-agent: ${b}\nAllow: /\n`).join('\n')}
User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
