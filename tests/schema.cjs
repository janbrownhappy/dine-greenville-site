// Checks the JSON-LD on every built page: valid JSON, the required properties for each
// type Google uses, and that headlines and questions really appear in the visible page.
// Run after a build: node tests/schema.cjs
const fs = require('fs');
const path = require('path');

const REQUIRED = {
  NewsMediaOrganization: ['name', 'url'],
  WebSite: ['name', 'url'],
  Article: ['headline', 'author', 'publisher', 'mainEntityOfPage'],
  BreadcrumbList: ['itemListElement'],
  FAQPage: ['mainEntity'],
  Event: ['name', 'startDate', 'location'],
  FoodEstablishment: ['name', 'address'],
  LocalBusiness: ['name', 'address'],
};
const pages = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) pages.push(p); } })('dist');

const problems = [];
const counts = {};
const visible = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').replace(/\s+/g, ' ');
for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!blocks.length) { problems.push(`${file}: no JSON-LD`); continue; }
  const text = visible(html);
  for (const [, raw] of blocks) {
    let data;
    try { data = JSON.parse(raw); } catch (e) { problems.push(`${file}: invalid JSON (${e.message})`); continue; }
    for (const node of data['@graph'] || [data]) {
      const t = node['@type'];
      counts[t] = (counts[t] || 0) + 1;
      for (const k of REQUIRED[t] || []) if (node[k] == null || (Array.isArray(node[k]) && !node[k].length)) problems.push(`${file}: ${t} missing ${k}`);
      if (t === 'Article' && !text.includes(node.headline.replace(/'/g, '’')) && !text.includes(node.headline)) problems.push(`${file}: Article headline not visible on page`);
      if (t === 'FAQPage') for (const q of node.mainEntity) if (!text.includes(q.name) && !text.includes(q.name.replace(/'/g, '’'))) problems.push(`${file}: FAQ question not visible: ${q.name}`);
      if (t === 'Event' && !text.includes(node.name)) problems.push(`${file}: Event not visible: ${node.name}`);
    }
  }
}
console.log(`Checked ${pages.length} pages. Types found: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ')}`);
if (problems.length) { console.error(`FAIL:\n  ${problems.join('\n  ')}`); process.exit(1); }
console.log('PASS: structured data is valid and matches the visible pages.');
