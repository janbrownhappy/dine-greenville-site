#!/usr/bin/env node
// Content check: runs before every build and in GitHub Actions.
//
//   node scripts/check-content.mjs --mode=production   exit 1 if anything would break or publish a placeholder
//   node scripts/check-content.mjs --mode=preview      never fails; the preview site shows the problems
//
// Messages name the file and the field (using the same labels as the editor) in plain English.
// Results are also written to src/generated/content-report.json for the preview banner.
import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';

const mode = (process.argv.find((a) => a.startsWith('--mode=')) || '--mode=production').split('=')[1];
const ROOT = process.cwd();
const errors = [];   // block production
const warnings = []; // shown, never block

const PLACEHOLDER = /\[(PLACEHOLDER|PHOTO CREDIT|PUBLISH DATE|SPONSOR)[^\]]*\]|\[CONFIRM[^\]]*\]?/g;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const IMAGE_EXT = /\.(jpe?g|png|webp|avif)$/i;

const LABELS = {
  title: 'Title', section: 'Section', brand: 'Brand (DINE or VINE)', issue: 'Issue', author: 'Author',
  date: 'Publish date', updated: 'Updated date', dek: 'Dek (one-line summary)', image: 'Main photo',
  imageAlt: 'Photo description (alt text)', imageCredit: 'Photo credit', imageFocus: 'Photo focus point',
  seoTitle: 'Search title', metaDescription: 'Search description', shortAnswer: 'The short answer',
  facts: 'Key facts', faq: 'Common questions', gallery: 'More photos', disclosure: 'Disclosure',
  body: 'Story text', status: 'Status', sponsor: 'Sponsor', sponsorSlot: 'Sponsor slot', reviewNote: 'Review note',
  name: 'Name', endDate: 'End date', time: 'Time', venue: 'Venue', address: 'Address', story: 'Related story',
  url: 'Web link', images: 'Photos', intro: 'Intro line', updated: 'Last updated', verified: 'Verified', cover: 'Cover image', coverAlt: 'Cover description (alt text)',
  flipbookUrl: 'Flipbook link', stories: 'Stories in this issue', volume: 'Volume', artwork: 'Ad artwork',
  artworkAlt: 'Ad description (alt text)', website: 'Website', places: 'Places', phone: 'Phone', email: 'Email',
  heroIssue: 'Homepage issue', spotlight: 'Spotlight quote', advertiseBanner: 'Advertise banner',
};
const label = (key) => LABELS[key] || key;

// Fields that hold notes for editors and never appear on the site.
const NOTE_FIELDS = new Set(['note', 'reviewNote', 'source', 'phoneNote']);

const refId = (v) => String(v ?? '').split('/').pop().replace(/\.(md|json)$/, '');
const rel = (p) => path.relative(ROOT, p);
const read = (p) => fs.readFileSync(p, 'utf8');
const exists = (p) => fs.existsSync(path.join(ROOT, p.replace(/^\/+/, '')));
const list = (dir, ext) =>
  fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => path.join(dir, f)) : [];

function loadMarkdown(file) {
  const text = read(file);
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text, parseError: 'The settings block at the top of the file is missing.' };
  try {
    return { data: parseYaml(m[1]) || {}, body: m[2] };
  } catch (e) {
    return { data: {}, body: m[2], parseError: `The settings block at the top of the file could not be read (${e.message.split('\n')[0]}).` };
  }
}
function loadJson(file) {
  try { return { data: JSON.parse(read(file)) }; }
  catch (e) { return { data: {}, parseError: `The file is not valid JSON (${e.message}).` }; }
}

const add = (bucket, file, field, message) => bucket.push({ file: rel(file), field: field ? label(field) : '', message });

/** Walk any value and report placeholders, naming the field (and item number in lists). */
function findPlaceholders(value, file, field, bucket, where = '') {
  if (typeof value === 'string') {
    const hits = value.match(PLACEHOLDER);
    if (hits) add(bucket, file, field, `${where}still has ${[...new Set(hits)].join(', ')}.`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => findPlaceholders(v, file, field, bucket, `${where}item ${i + 1}: `));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (!NOTE_FIELDS.has(k)) findPlaceholders(v, file, field, bucket, `${where}${label(k)} `);
    }
  }
}

function checkImage(file, field, p, bucket = errors) {
  if (!p) return;
  if (/^https?:\/\//.test(p)) { add(bucket, file, field, `uses an outside link (${p}). Upload the photo through the editor instead.`); return; }
  if (!IMAGE_EXT.test(p)) add(warnings, file, field, `"${p}" is not a JPG, PNG, WebP or AVIF file and may not display.`);
  if (!exists(p)) add(bucket, file, field, `points to "${p}", which does not exist. Choose the photo again.`);
}

function checkStatus(file, data) {
  if (data.status && !['draft', 'published'].includes(data.status)) {
    add(errors, file, 'status', `must be Draft or Published, not "${data.status}".`);
  }
  return data.status === 'published';
}

function requireFields(file, data, fields) {
  for (const f of fields) {
    const v = data[f];
    if (v === undefined || v === null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length)) {
      add(errors, file, f, 'is empty. It is required before this can be published.');
    }
  }
}

function checkPublishedText(file, data, body) {
  for (const [k, v] of Object.entries(data)) if (!NOTE_FIELDS.has(k)) findPlaceholders(v, file, k, errors);
  if (body) findPlaceholders(body, file, 'body', errors);
  if (data.reviewNote) add(errors, file, 'reviewNote', `is still set ("${data.reviewNote}"). Resolve it and clear the note before publishing.`);
}

function checkSeo(file, data) {
  if (data.seoTitle && data.seoTitle.length > 65) add(warnings, file, 'seoTitle', `is ${data.seoTitle.length} characters; search results show about 60.`);
  if (data.metaDescription && data.metaDescription.length > 160) add(warnings, file, 'metaDescription', `is ${data.metaDescription.length} characters; aim for 160 or fewer.`);
}

// ---------- Load everything ----------
const issuesDir = 'content/issues';
const issues = list(issuesDir, '.json').map((f) => ({ file: f, id: path.basename(f, '.json'), ...loadJson(f) }));
const storyFiles = [...list('content/posts', '.md'), ...list('content/sponsored', '.md')];
const stories = storyFiles.map((f) => ({ file: f, id: path.basename(f, '.md'), ...loadMarkdown(f) }));
const storyIds = new Set(stories.map((s) => s.id));
const issueNames = new Set(issues.map((i) => i.data.issue).filter(Boolean));
const advertiserIds = new Set(list('content/advertisers', '.json').map((f) => path.basename(f, '.json')));

// ---------- Stories ----------
const STORY_REQUIRED = ['title', 'section', 'brand', 'author', 'date', 'dek', 'image', 'imageAlt', 'imageCredit', 'shortAnswer', 'seoTitle', 'metaDescription'];
const seenIds = new Map();
for (const s of stories) {
  const { file, data, body } = s;
  if (s.parseError) { add(errors, file, '', s.parseError); continue; }
  if (seenIds.has(s.id)) add(errors, file, '', `has the same web address (/stories/${s.id}) as ${rel(seenIds.get(s.id))}. Rename one of them.`);
  seenIds.set(s.id, file);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.id)) add(errors, file, '', `The file name "${path.basename(file)}" becomes the web address. Use only lowercase letters, numbers and dashes.`);
  if (!data.title) add(errors, file, 'title', 'is empty.');
  const published = checkStatus(file, data);
  checkImage(file, 'image', data.image);
  (data.gallery || []).forEach((g) => checkImage(file, 'gallery', g?.image, errors));
  if (data.brand && !['DINE', 'VINE'].includes(data.brand)) add(errors, file, 'brand', `must be DINE or VINE, not "${data.brand}".`);
  if (data.issue && !issueNames.has(data.issue)) add(warnings, file, 'issue', `"${data.issue}" does not match any issue in content/issues.`);
  if (data.date && !ISO_DATE.test(String(data.date)) && !String(data.date).startsWith('[')) add(errors, file, 'date', `"${data.date}" is not a date. Use the date picker.`);
  (data.related || []).map(refId).forEach((r) => { if (!storyIds.has(r)) add(warnings, file, 'related', `lists "${r}", which is not a story.`); });
  if (data.sponsorSlot && !advertiserIds.has(refId(data.sponsorSlot))) add(errors, file, 'sponsorSlot', `points to advertiser "${data.sponsorSlot}", which does not exist.`);
  if (data.sponsored && !data.disclosure) add(errors, file, 'disclosure', 'is empty. Sponsored stories must say who paid for them.');
  checkSeo(file, data);
  if (published) {
    requireFields(file, data, STORY_REQUIRED);
    if (data.date && !ISO_DATE.test(String(data.date))) add(errors, file, 'date', 'needs a real date before publishing.');
    if (!body || !body.trim()) add(errors, file, 'body', 'is empty.');
    checkPublishedText(file, data, body);
  }
}

// ---------- Issues ----------
for (const i of issues) {
  const { file, data } = i;
  if (i.parseError) { add(errors, file, '', i.parseError); continue; }
  const published = checkStatus(file, data);
  checkImage(file, 'cover', data.cover);
  for (const id of [...(data.stories || []), ...(data.sponsored || [])].map(refId)) {
    if (!storyIds.has(id)) add(errors, file, 'stories', `lists "${id}", which is not a story.`);
  }
  if (published) {
    requireFields(file, data, ['title', 'issue', 'cover', 'coverAlt']);
    checkPublishedText(file, data);
  }
}

// ---------- Events ----------
for (const f of list('content/events', '.json')) {
  const { data, parseError } = loadJson(f);
  if (parseError) { add(errors, f, '', parseError); continue; }
  const published = checkStatus(f, data);
  if (data.date && !ISO_DATE.test(data.date)) add(errors, f, 'date', `"${data.date}" is not a date. Use the date picker.`);
  if (data.endDate && !ISO_DATE.test(data.endDate)) add(errors, f, 'endDate', `"${data.endDate}" is not a date.`);
  if (data.endDate && data.date && data.endDate < data.date) add(errors, f, 'endDate', 'is before the start date.');
  if (data.story && !storyIds.has(refId(data.story))) add(errors, f, 'story', `points to "${data.story}", which is not a story.`);
  if (published) {
    requireFields(f, data, ['name', 'date', 'venue']);
    if (!data.verified) add(warnings, f, 'verified', 'is off. The event will show, but search engines will not get event details until it is verified.');
    checkPublishedText(f, data);
  }
}

// ---------- Advertisers ----------
for (const f of list('content/advertisers', '.json')) {
  const { data, parseError } = loadJson(f);
  if (parseError) { add(errors, f, '', parseError); continue; }
  const published = checkStatus(f, data);
  checkImage(f, 'artwork', data.artwork);
  if (published) {
    requireFields(f, data, ['name']);
    if (data.artwork) requireFields(f, data, ['artworkAlt']);
    checkPublishedText(f, data);
  }
}

// ---------- Guides and pages ----------
for (const f of [...list('content/guides', '.md'), ...list('content/pages', '.md')]) {
  const { data, body, parseError } = loadMarkdown(f);
  if (parseError) { add(errors, f, '', parseError); continue; }
  const published = checkStatus(f, data);
  checkImage(f, 'image', data.image);
  (data.images || []).forEach((p, n) => checkImage(f, 'images', p?.image));
  checkSeo(f, data);
  if (published) {
    requireFields(f, data, ['title', 'metaDescription']);
    if (data.image) requireFields(f, data, ['imageAlt', 'imageCredit']);
    (data.images || []).forEach((p, n) => {
      if (!p?.alt) add(errors, f, 'images', `photo ${n + 1} needs a description (alt text).`);
      if (!p?.credit) add(errors, f, 'images', `photo ${n + 1} needs a photo credit.`);
    });
    if (data.sponsor && !advertiserIds.has(refId(data.sponsor))) add(errors, f, 'sponsor', `points to advertiser "${data.sponsor}", which does not exist.`);
    checkPublishedText(f, data, body);
  }
}

// ---------- Site-wide settings (always live) ----------
for (const f of ['content/settings/site.json', 'content/settings/home.json']) {
  if (!fs.existsSync(f)) { add(errors, f, '', 'is missing.'); continue; }
  const { data, parseError } = loadJson(f);
  if (parseError) { add(errors, f, '', parseError); continue; }
  for (const [k, v] of Object.entries(data)) if (!NOTE_FIELDS.has(k)) findPlaceholders(v, f, k, errors);
  if (f.endsWith('home.json')) {
    if (data.heroIssue && !issues.some((i) => i.id === refId(data.heroIssue))) add(errors, f, 'heroIssue', `points to "${data.heroIssue}", which is not an issue.`);
    if (data.spotlight?.story && !storyIds.has(refId(data.spotlight.story))) add(errors, f, 'spotlight', `links to "${data.spotlight.story}", which is not a story.`);
    checkImage(f, 'spotlight', data.spotlight?.image);
    (data.featuredStories || []).map(refId).forEach((id) => { if (!storyIds.has(id)) add(errors, f, 'featuredStories', `lists "${id}", which is not a story.`); });
  }
}
{
  const f = 'content/pickup-locations.json';
  if (fs.existsSync(f)) {
    const { data, parseError } = loadJson(f);
    if (parseError) add(errors, f, '', parseError);
    else if (!Array.isArray(data)) add(errors, f, '', 'must be a list of locations.');
  }
}

// ---------- Report ----------
const report = { mode, checkedAt: new Date().toISOString(), errors, warnings };
fs.mkdirSync('src/generated', { recursive: true });
fs.writeFileSync('src/generated/content-report.json', JSON.stringify(report, null, 2) + '\n');

const fmt = (x) => `  - ${x.file}${x.field ? ` → ${x.field}` : ''}: ${x.message}`;
if (warnings.length) console.log(`Content warnings (${warnings.length}):\n${warnings.map(fmt).join('\n')}\n`);
if (errors.length) {
  const head = mode === 'production'
    ? `Content check failed: ${errors.length} problem(s). The live site was not changed.`
    : `Content problems (${errors.length}). The preview site lists them; production would refuse to publish:`;
  console.log(`${head}\n${errors.map(fmt).join('\n')}`);
  if (mode === 'production') process.exit(1);
} else {
  console.log('Content check passed.');
}
