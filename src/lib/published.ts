// What the live site publishes. The sitemap and RSS feed use this even on the preview
// site, so a draft can never be listed for search engines.
import { getCollection } from 'astro:content';
import { isRealDate } from './dates';

const live = (e: { data: { status: string } }) => e.data.status === 'published';
export type Url = { path: string; lastmod?: string };

export async function publishedUrls(): Promise<Url[]> {
  const stories = (await getCollection('stories')).filter(live);
  const guides = (await getCollection('guides')).filter(live);
  const pages = (await getCollection('pages')).filter(live);
  const issues = (await getCollection('issues')).filter(live);
  const mod = (...d: string[]) => d.filter(isRealDate).sort().pop();

  const urls: Url[] = [
    { path: '/' },
    { path: '/stories' },
    { path: '/dine' },
    { path: '/vine' },
    { path: '/events' },
    { path: '/pickup-locations' },
    ...(issues.length ? [{ path: '/magazine' }] : []),
    ...(guides.length ? [{ path: '/guides' }] : []),
    ...pages.map((p) => ({ path: `/${p.id}`, lastmod: mod(p.data.updated) })),
    ...guides.map((g) => ({ path: `/guides/${g.id}`, lastmod: mod(g.data.updated) })),
    ...stories.map((s) => ({ path: `/stories/${s.id}`, lastmod: mod(s.data.date, s.data.updated) })),
  ];
  return urls;
}

export async function publishedStories() {
  return (await getCollection('stories'))
    .filter((s) => live(s) && isRealDate(s.data.date))
    .sort((a, b) => b.data.date.localeCompare(a.data.date));
}
