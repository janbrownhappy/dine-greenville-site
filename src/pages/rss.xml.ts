import type { APIRoute } from 'astro';
import { publishedStories } from '../lib/published';
import { site as settings } from '../site';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Publish dates are calendar days; use noon Eastern so the day never shifts.
const rfc822 = (d: string) => new Date(`${d}T12:00:00-05:00`).toUTCString();

export const GET: APIRoute = async ({ site }) => {
  const base = site!.href.replace(/\/$/, '');
  const stories = (await publishedStories()).slice(0, 50);
  const items = stories.map((s) => {
    const url = `${base}/stories/${s.id}`;
    return `    <item>
      <title>${esc(s.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${rfc822(s.data.date)}</pubDate>
      ${s.data.dek ? `<description>${esc(s.data.dek)}</description>` : ''}
      <category>${esc(s.data.brand)}</category>
    </item>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(settings.name)}</title>
    <link>${base}/</link>
    <description>${esc(settings.tagline)}</description>
    <language>en-us</language>
    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />
${items.join('\n')}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
