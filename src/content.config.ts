// Content collections. Every file in content/ is loaded here.
//
// These schemas are deliberately tolerant: they give types and defaults, but they do not
// reject unfinished drafts. The strict rules (required fields, real dates, no placeholders
// on published items) live in scripts/check-content.mjs, which fails the production build
// and shows plain-English errors on the preview site instead of crashing it.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const fileId = ({ entry }: { entry: string }) =>
  entry.split('/').pop()!.replace(/\.(md|json)$/, '');

// Editor references are saved as file paths ("content/posts/x.md"); older content uses bare names.
const ref = z.string().nullish().transform((v) => (v ?? '').split('/').pop()!.replace(/\.(md|json)$/, ''));
const refs = z.array(z.string()).nullish().transform((v) => (v ?? []).map((x) => x.split('/').pop()!.replace(/\.(md|json)$/, '')));

const status = z.enum(['draft', 'published']).catch('draft').default('draft');
const str = z.string().nullish().transform((v) => v ?? '');
const brand = z.enum(['DINE', 'VINE']).catch('VINE').default('VINE');

const fact = z.object({ label: str, value: str });
const question = z.object({ q: str, a: str });
const photo = z.object({ image: str, alt: str, credit: str });

const stories = defineCollection({
  loader: glob({ pattern: ['posts/*.md', 'sponsored/*.md'], base: './content', generateId: fileId }),
  schema: z.object({
    title: z.string(),
    section: str,
    brand,
    issue: str,
    author: str,
    date: str,                     // YYYY-MM-DD; drafts may hold [PUBLISH DATE]
    updated: str,
    dek: str,
    image: str,
    imageAlt: str,
    imageCredit: str,
    imageFocus: str,               // CSS object-position for cropped cards, e.g. "50% 25%"
    seoTitle: str,
    metaDescription: str,
    shortAnswer: str,
    facts: z.array(fact).nullish().transform((v) => v ?? []),
    faq: z.array(question).nullish().transform((v) => v ?? []),
    gallery: z.array(photo).nullish().transform((v) => v ?? []),
    disclosure: str,
    related: refs,
    sponsored: z.boolean().catch(false).default(false),
    sponsor: str,
    sponsorSlot: ref,              // advertiser file name for the story's one ad slot
    eventStatus: str,
    reviewNote: str,
    status,
  }),
});

const issues = defineCollection({
  loader: glob({ pattern: '*.json', base: './content/issues', generateId: fileId }),
  schema: z.object({
    title: z.string(),
    issue: z.string(),             // matches the "issue" field on stories, e.g. "Winter 26/27"
    brand,
    volume: str,
    season: str,
    sortDate: str,
    cover: str,
    coverAlt: str,
    coverPhotography: str,
    presentedBy: str,
    headline: str,
    dek: str,
    flipbookUrl: str,
    stories: refs,
    sponsored: refs,
    note: str,
    status,
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '*.json', base: './content/events', generateId: fileId }),
  schema: z.object({
    name: z.string(),
    date: str,                     // YYYY-MM-DD
    endDate: str,
    time: str,
    venue: str,
    address: str,
    description: str,
    url: str,
    story: ref,
    verified: z.boolean().catch(false).default(false),
    source: str,
    note: str,
    status,
  }),
});

const advertisers = defineCollection({
  loader: glob({ pattern: '*.json', base: './content/advertisers', generateId: fileId }),
  schema: z.object({
    name: z.string(),
    issues: z.array(z.string()).nullish().transform((v) => v ?? []),
    printPage: z.number().nullish(),
    artwork: str,
    artworkAlt: str,
    background: str,
    website: str,
    placements: z.array(z.string()).nullish().transform((v) => v ?? []),
    webPlacementApproved: z.boolean().catch(false).default(false),
    note: str,
    status,
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/guides', generateId: fileId }),
  schema: z.object({
    title: z.string(),
    brand,
    dek: str,
    image: str,
    imageAlt: str,
    imageCredit: str,
    seoTitle: str,
    metaDescription: str,
    shortAnswer: str,
    sponsor: ref,
    updated: str,
    places: z
      .array(z.object({ name: str, address: str, neighborhood: str, description: str, url: str }))
      .nullish()
      .transform((v) => v ?? []),
    faq: z.array(question).nullish().transform((v) => v ?? []),
    status,
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/pages', generateId: fileId }),
  schema: z.object({
    title: z.string(),
    label: str,
    intro: str,
    seoTitle: str,
    metaDescription: str,
    images: z.array(photo).nullish().transform((v) => v ?? []),
    faq: z.array(question).nullish().transform((v) => v ?? []),
    updated: str,
    status,
  }),
});

export const collections = { stories, issues, events, advertisers, guides, pages };
