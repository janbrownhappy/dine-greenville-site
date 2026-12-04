// Checks that a visitor never sees past events as "upcoming", even if the daily rebuild is late.
// Serves files straight from dist/ (no server needed). Build first, e.g.:
//   SITE_TODAY=2026-12-12 PUBLIC_SITE_ENV=preview npx astro build && node tests/events-clock.cjs 2026-12-13
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const day = process.argv[2] || '2026-12-13';
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext();
  await ctx.route('http://site.test/**', (route) => {
    let p = decodeURIComponent(new URL(route.request().url()).pathname);
    let f = path.join('dist', p);
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, body: fs.readFileSync(f), contentType: types[path.extname(f)] || 'application/octet-stream' });
  });
  const p = await ctx.newPage();
  await p.clock.setFixedTime(new Date(`${day}T15:00:00Z`));
  await p.goto('http://site.test/events/');
  const visible = await p.$$eval('[data-upcoming] .event', (els) => els.filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.dataset.lastDay));
  const stale = visible.filter((d) => d < day);
  await b.close();
  if (stale.length) { console.error(`FAIL: on ${day}, past events still show as upcoming: ${stale.join(', ')}`); process.exit(1); }
  console.log(`PASS: on ${day}, upcoming shows only events ending ${day} or later (${visible.length} shown).`);
})();
