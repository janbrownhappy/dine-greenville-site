// Finds broken internal links and missing assets in the built site (dist/).
// Also follows the redirect map. Run after a build: node tests/links.cjs
const fs = require('fs');
const path = require('path');

const pages = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name.endsWith('.html')) pages.push(p); } })('dist');

const exists = (p) => {
  const f = path.join('dist', decodeURIComponent(p));
  return (fs.existsSync(f) && fs.statSync(f).isFile()) || fs.existsSync(path.join(f, 'index.html')) || fs.existsSync(f + '.html');
};
const broken = new Map();
for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  for (const [, url] of html.matchAll(/(?:href|src)="([^"#?]*)(?:[#?][^"]*)?"/g)) {
    if (!url.startsWith('/') || url.startsWith('//')) continue;
    if (!exists(url)) broken.set(url, [...(broken.get(url) || []), file.replace(/^dist/, '').replace(/index\.html$/, '')]);
  }
  for (const [, set] of html.matchAll(/srcset="([^"]+)"/g))
    for (const part of set.split(',')) { const u = part.trim().split(' ')[0]; if (u.startsWith('/') && !exists(u)) broken.set(u, ['(srcset) ' + file]); }
}
// Redirect targets must exist too.
if (fs.existsSync('public/_redirects'))
  for (const line of fs.readFileSync('public/_redirects', 'utf8').split('\n')) {
    const [from, to] = line.trim().split(/\s+/);
    if (!from || from.startsWith('#') || !to || !to.startsWith('/')) continue;
    const p = to.split('#')[0] || '/';
    if (!exists(p)) broken.set(p, [`_redirects: ${from}`]);
  }
console.log(`Checked ${pages.length} pages.`);
if (broken.size) {
  console.error(`FAIL: ${broken.size} broken link(s):`);
  for (const [u, from] of broken) console.error(`  ${u}  (from ${[...new Set(from)].slice(0, 3).join(', ')})`);
  process.exit(1);
}
console.log('PASS: no broken internal links.');
