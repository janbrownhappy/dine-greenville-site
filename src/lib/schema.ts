// Structured data (JSON-LD). Every value here must match what the page shows.
import { site } from '../site';
import { isRealDate } from './dates';

const SITE = site.url.replace(/\/$/, '');
export const abs = (path: string) => (path.startsWith('http') ? path : `${SITE}${path.startsWith('/') ? '' : '/'}${path}`);
const ORG_ID = `${SITE}/#organization`;
const SITE_ID = `${SITE}/#website`;

export function organization() {
  const a = site.address;
  return {
    '@type': 'NewsMediaOrganization',
    '@id': ORG_ID,
    name: site.name,
    alternateName: site.shortName,
    url: `${SITE}/`,
    email: site.email,
    ...(site.phone && { telephone: `+1-${site.phone.replace(/\D/g, '').slice(-10).replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')}` }),
    ...(a.street && a.locality && {
      address: { '@type': 'PostalAddress', streetAddress: a.street, addressLocality: a.locality, addressRegion: a.region, postalCode: a.postalCode, addressCountry: 'US' },
    }),
    ...(site.social.length && { sameAs: site.social.map((s) => s.url) }),
  };
}

export function website() {
  return { '@type': 'WebSite', '@id': SITE_ID, url: `${SITE}/`, name: site.name, publisher: { '@id': ORG_ID }, inLanguage: 'en-US' };
}

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function faqPage(faq: { q: string; a: string }[], path: string) {
  if (!faq.length) return undefined;
  return {
    '@type': 'FAQPage',
    '@id': `${abs(path)}#faq`,
    mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

/** "Sophie Lomax, Sandpiper Agency" -> a Person with an affiliation. */
function person(author: string) {
  const [name, ...rest] = author.split(',').map((s) => s.trim());
  return { '@type': 'Person', name, ...(rest.length && { affiliation: { '@type': 'Organization', name: rest.join(', ') } }) };
}

export function article(o: {
  path: string; title: string; description: string; image?: string; author: string;
  date: string; updated: string; section: string; sponsor?: string;
}) {
  return {
    '@type': 'Article',
    '@id': `${abs(o.path)}#article`,
    headline: o.title,
    description: o.description,
    url: abs(o.path),
    mainEntityOfPage: abs(o.path),
    ...(o.image && { image: [abs(o.image)] }),
    ...(o.author && { author: person(o.author) }),
    ...(isRealDate(o.date) && { datePublished: o.date }),
    ...(isRealDate(o.updated) ? { dateModified: o.updated } : isRealDate(o.date) ? { dateModified: o.date } : {}),
    ...(o.section && { articleSection: o.section }),
    ...(o.sponsor && { sponsor: { '@type': 'Organization', name: o.sponsor } }),
    publisher: { '@id': ORG_ID },
    isPartOf: { '@id': SITE_ID },
    inLanguage: 'en-US',
  };
}

/** Only for events that are verified and have a real date and a venue. */
export function event(e: { name: string; date: string; endDate: string; time: string; venue: string; address: string; description: string; url: string; verified: boolean }, pageUrl: string) {
  if (!e.verified || !isRealDate(e.date) || !e.venue) return undefined;
  return {
    '@type': 'Event',
    name: e.name,
    startDate: e.date,
    ...(isRealDate(e.endDate) && { endDate: e.endDate }),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: e.venue, ...(e.address && { address: e.address }) },
    ...(e.description && { description: e.description }),
    url: e.url || pageUrl,
  };
}

/** A business listed with a confirmed street address (guide places). */
export function localBusiness(p: { name: string; address: string; url: string; description: string }, food: boolean) {
  if (!p.name || !p.address) return undefined;
  return {
    '@type': food ? 'FoodEstablishment' : 'LocalBusiness',
    name: p.name,
    address: p.address,
    ...(p.url && { url: p.url }),
    ...(p.description && { description: p.description }),
  };
}

export function graph(nodes: unknown[]) {
  return { '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) };
}
