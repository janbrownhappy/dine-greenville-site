# Deploying on Cloudflare Pages

Two Cloudflare Pages projects build from the same GitHub repository:

| Project | Shows | Who can see it | Builds when |
| --- | --- | --- | --- |
| `dine-greenville-preview` | Drafts and published, with placeholder flags | Only people you allow (Cloudflare Access) | Every save in the editor, plus daily |
| `dine-greenville` | Published only | Everyone, at www.dine-greenville.info | Every save in the editor, plus daily |

If a save breaks the live build, Cloudflare keeps the last good version live and the content-check workflow opens a GitHub issue that names the file and field.

Cloudflare Pages, Pages Functions (used only for old `/blog` links) and Cloudflare Access (up to 50 people) are free.

## 1. Preview site (do this now)

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
   Authorize GitHub and pick `janbrownhappy/dine-greenville-site`.
2. Project name: `dine-greenville-preview`.
3. **Production branch:** `claude/blissful-hopper-e7hb76` for now. Switch it to `main` at launch.
4. Framework preset: **None**. Build command: `npm run build:cloudflare`. Build output directory: `dist`.
5. **Environment variables** (Production):

   | Name | Value |
   | --- | --- |
   | `PUBLIC_SITE_ENV` | `preview` |
   | `NODE_VERSION` | `22.23.5` |

6. **Save and Deploy.** The first build takes about 2 minutes (it converts every photo to AVIF and WebP).
7. Lock it: **Zero Trust** → **Access** → **Applications** → **Add an application** → **Self-hosted**.
   - Domain: `dine-greenville-preview.pages.dev` and also `*.dine-greenville-preview.pages.dev`.
   - Policy: **Allow**, Include → **Emails** → your address and each editor's address.
   - Login method: **One-time PIN** (a code by email; no account needed).
8. Settings → **Builds** → **Deploy hooks** → add a hook named `daily`. Copy the URL into GitHub:
   repository **Settings** → **Secrets and variables** → **Actions** → New secret `CF_DEPLOY_HOOK_PREVIEW`.
9. **Notifications** → add **Pages** → **Deployment failure** for both projects, to your email.

## 2. Live site (at launch, with your go-ahead)

Do not start this until the launch checklist is done. It is the step that replaces the Lovable site.

1. Merge the website branch into `main`.
2. Create a second Pages project the same way: name `dine-greenville`, production branch `main`,
   build command `npm run build:cloudflare`, output `dist`. Environment variables:

   | Name | Value |
   | --- | --- |
   | `NODE_VERSION` | `22.23.5` |
   | `PUBLIC_NEWSLETTER_ACTION` | `https://submit.jotform.com/submit/<newsletter form ID>` |
   | `PUBLIC_NEWSLETTER_FIELDS` | e.g. `{"email":"q3_email"}` |
   | `PUBLIC_ADVERTISE_ACTION` | `https://submit.jotform.com/submit/<inquiry form ID>` |
   | `PUBLIC_ADVERTISE_FIELDS` | the field map, see `.env.example` |
   | `PUBLIC_ANALYTICS_PROVIDER` | `rybbit` |
   | `PUBLIC_ANALYTICS_SITE_ID` | your Rybbit site ID |
   | `PUBLIC_GSC_VERIFICATION` | the Google Search Console code |

   Set the same form variables on the preview project so editors can test the forms there.
3. Add a deploy hook and save it as GitHub secret `CF_DEPLOY_HOOK_PRODUCTION`.
4. Change the preview project's production branch to `main`.
5. **Custom domains** → add `www.dine-greenville.info`. This changes DNS and takes the Lovable site
   off the address. Then add a redirect rule: `dine-greenville.info/*` → `https://www.dine-greenville.info/${1}`, 301.
6. **Security → Bots / AI Crawl Control**: make sure AI crawlers are not blocked if you want to appear in AI answers.
7. Submit `https://www.dine-greenville.info/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## Checks you can run on any build

```
npm run build:preview   # or npm run build for the live rules
npm run test:layout     # 9 widths, overflow, menu, no-JS (PAGES=/,/events to choose pages)
npm run test:schema     # structured data valid and matches the page
npm run test:links      # broken internal links and redirect targets
node tests/a11y.cjs     # WCAG 2.2 A/AA scan (axe)
node tests/events-clock.cjs
```
