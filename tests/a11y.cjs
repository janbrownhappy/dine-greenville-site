// Accessibility scan (axe-core) of every built page against WCAG 2.2 A and AA rules,
// on a phone and a desktop width. Run after a build: node tests/a11y.cjs
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const serveDist = require('./serve-dist.cjs');

const pages = [];
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (f.name === 'index.html') pages.push('/' + path.relative('dist', path.dirname(p)).replace(/\\/g, '/')); } })('dist');
pages.push('/404');

(async () => {
  const browser = await chromium.launch();
  const problems = [];
  for (const vp of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
    const ctx = await browser.newContext({ viewport: vp });
    await serveDist(ctx);
    for (const p of pages) {
      const page = await ctx.newPage();
      await page.goto('http://site.test' + (p === '/' ? '/' : p.replace(/\/$/, '')));
      const r = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .exclude('.preview-banner')   // preview-only banner
        .analyze();
      for (const v of r.violations)
        problems.push(`${p} @${vp.width}: ${v.id} (${v.impact}) ${v.help} -> ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`);
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
  console.log(`Scanned ${pages.length} pages at 2 widths.`);
  if (problems.length) { console.error(`FAIL: ${problems.length} issue(s)\n  ${[...new Set(problems)].join('\n  ')}`); process.exit(1); }
  console.log('PASS: no WCAG 2.2 A/AA violations found by axe.');
})();
