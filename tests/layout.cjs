// Layout checks: no horizontal overflow at any required width, phone menu works by keyboard,
// and screenshots for review. Run against a built site: `npm run build && npx astro preview`.
// Usage: BASE_URL=http://localhost:4321 PAGES=/,/404 node tests/layout.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const serveDist = require('./serve-dist.cjs');

const BASE = process.env.BASE_URL || 'http://localhost:4321';
const LOCAL = BASE === 'http://site.test';   // serve dist/ directly, no server needed
const PAGES = (process.env.PAGES || '/').split(',');
const SHOTS = process.env.SHOTS !== '0';
const VIEWPORTS = [
  { name: '360', width: 360, height: 780 },
  { name: '390', width: 390, height: 844 },
  { name: '430', width: 430, height: 932 },
  { name: '768', width: 768, height: 1024 },
  { name: '1024', width: 1024, height: 768 },
  { name: '1280', width: 1280, height: 800 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1920', width: 1920, height: 1080 },
  { name: 'phone-landscape', width: 844, height: 390 },
];

(async () => {
  const browser = await chromium.launch();
  const failures = [];
  fs.mkdirSync('screenshots', { recursive: true });

  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    if (LOCAL) await serveDist(page);
    for (const path of PAGES) {
      await page.goto(BASE + path, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => {
        const w = document.documentElement.clientWidth;
        const wide = [...document.querySelectorAll('body *')]
          .filter((el) => el.getBoundingClientRect().right > w + 1)
          .slice(0, 5)
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`);
        return { scroll: document.documentElement.scrollWidth, width: w, wide };
      });
      if (overflow.scroll > overflow.width) {
        failures.push(`${path} @ ${vp.name}: page is ${overflow.scroll}px wide in a ${overflow.width}px viewport (${overflow.wide.join(', ')})`);
      }
      const bodySize = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
      if (bodySize < 17) failures.push(`${path} @ ${vp.name}: body text ${bodySize}px is under 17px`);
      if (SHOTS) {
        // Scroll through the page so lazy-loaded images load before the full-page screenshot.
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
          window.scrollTo(0, 0);
        });
        await page.waitForLoadState('networkidle');
        const slug = path === '/' ? 'home' : path.replace(/\//g, '_').replace(/^_/, '');
        await page.screenshot({ path: `screenshots/${slug}-${vp.name}.png`, fullPage: true });
      }
    }

    // Phone menu: button shown below 960px, toggles aria-expanded, closes on Escape, returns focus.
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const button = page.locator('.menu-button');
    const isPhone = vp.width < 960;
    if ((await button.isVisible()) !== isPhone) {
      failures.push(`menu @ ${vp.name}: menu button visible=${!isPhone}, expected ${isPhone}`);
    }
    if (isPhone) {
      const box = await button.boundingBox();
      if (box.width < 44 || box.height < 44) failures.push(`menu @ ${vp.name}: button ${box.width}x${box.height} is under 44px`);
      await button.focus();
      await page.keyboard.press('Enter');
      const open = await button.getAttribute('aria-expanded');
      const navVisible = await page.locator('#site-nav a').first().isVisible();
      if (open !== 'true' || !navVisible) failures.push(`menu @ ${vp.name}: Enter did not open the menu`);
      if (SHOTS && vp.name === '390') await page.screenshot({ path: 'screenshots/menu-open-390.png' });
      await page.keyboard.press('Tab');
      await page.keyboard.press('Escape');
      const closed = await button.getAttribute('aria-expanded');
      const focused = await page.evaluate(() => document.activeElement?.classList.contains('menu-button'));
      if (closed !== 'false' || !focused) failures.push(`menu @ ${vp.name}: Escape did not close the menu and return focus`);
    }
    await page.close();
  }

  // Without JavaScript, all nav links must still be reachable.
  const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 780 } });
  if (LOCAL) await serveDist(ctx);
  const nojs = await ctx.newPage();
  await nojs.goto(BASE + '/');
  if (!(await nojs.locator('#site-nav a').first().isVisible())) failures.push('no-JS: nav links are hidden');
  await ctx.close();

  await browser.close();
  if (failures.length) {
    console.error('FAIL\n' + failures.map((f) => ' - ' + f).join('\n'));
    process.exit(1);
  }
  console.log(`PASS: ${PAGES.length} page(s) x ${VIEWPORTS.length} viewports, menu and no-JS checks`);
})();
