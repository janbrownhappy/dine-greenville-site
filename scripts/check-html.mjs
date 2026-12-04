// Publishing guardrail, part 2: after the production build, scan every built page and feed.
// If any still contains placeholder text, stop so the live site is not changed.
// (Part 1, scripts/check-content.mjs, checks the content files before the build.)
import fs from 'node:fs';
import path from 'node:path';

const TOKENS = ['[PLACEHOLDER]', '[PHOTO CREDIT]', '[PUBLISH DATE]', '[CONFIRM', '[SPONSOR]'];
if (process.env.PUBLIC_SITE_ENV === 'preview') { console.log('Placeholder scan skipped (preview build).'); process.exit(0); }

const files = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p);
    else if (/\.(html|xml|txt|json)$/.test(f.name)) files.push(p);
  }
})('dist');

const problems = [];
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8');
  for (const t of TOKENS) {
    const i = text.indexOf(t);
    if (i !== -1) {
      const around = text.slice(Math.max(0, i - 60), i + 80).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      problems.push(`  - ${f.replace(/^dist/, '').replace(/index\.html$/, '') || '/'} → contains ${t}: "…${around}…"`);
    }
  }
}
if (problems.length) {
  console.error(`\nPlaceholder scan failed: ${problems.length} problem(s). The live site was not changed.\n${problems.join('\n')}\n`);
  process.exit(1);
}
console.log(`Placeholder scan passed: ${files.length} files checked.`);
