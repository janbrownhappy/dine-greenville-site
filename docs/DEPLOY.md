# Deploying on Cloudflare Workers

Cloudflare now hosts static sites as Workers with static assets (the dashboard no longer offers
new Pages projects). Two Workers build from the same GitHub repository, set up by `wrangler.jsonc`:

| Worker | Shows | Who can see it | Builds when |
| --- | --- | --- | --- |
| `dine-greenville-preview` | Drafts and published, with placeholder flags | Only people you allow (Cloudflare Access) | Every save in the editor, plus daily |
| `dine-greenville` | Published only | Everyone, at www.dine-greenville.info | Every save in the editor, plus daily |

If a save breaks the build, Cloudflare keeps the last good version live and the content-check
workflow opens a GitHub issue that names the file and field.

Each Worker serves the built pages from `dist/`. `public/_redirects` handles the old site's
simple links, and `worker/index.js` handles old `/blog?blogPost=...` links and the 404 page.
The free Workers plan covers this site; Cloudflare Access is free for up to 50 people.

## 1. Preview site (do this now)

1. Cloudflare dashboard → **Workers & Pages** → **Create application** → **From Git repository**.
   Connect GitHub (give access to only `janbrownhappy/dine-greenville-site`) and pick the repository.
2. Fill in the settings:

   | Setting | Value |
   | --- | --- |
   | Project / Worker name | `dine-greenville-preview` |
   | Production branch | `claude/blissful-hopper-e7hb76` for now (switch to `main` at launch) |
   | Build command | `npm run build:preview` |
   | Deploy command | `npx wrangler deploy --env preview` |
   | Root directory | leave empty |
   | Builds for non-production branches | off |

   No variables are needed: the Node version comes from `.nvmrc`, and the form and analytics
   settings from `.env.production`. The build command turns on preview mode.
   The setup screen has no branch setting, so the first build runs on `main` and fails (nothing is
   published). Then open the Worker → **Settings** → **Builds**: set **Production branch** to
   `claude/blissful-hopper-e7hb76`, and if **API token** says "unavailable", choose
   **Create new token** (name `dine-greenville-builds`). Save, then push or retry a build.
3. **Deploy.** The first build takes 3–4 minutes (it converts every photo to AVIF and WebP).
   The address is shown on the Worker's page, in the form
   `dine-greenville-preview.<your-account>.workers.dev`.
4. Lock it. The first time, Cloudflare asks you to **Set up Zero Trust** (Free plan; team name
   `spring-wood-9192`, already done). Then open the Worker → **Access** tab →
   **Protect this Worker behind Access**:
   - Scope: **All traffic** (not "Previews only", which leaves the main address public).
   - Authentication policy: **Cloudflare account** lets in only members of your Cloudflare account.
     For editors without a Cloudflare login, create a policy in Zero Trust → **Access controls** →
     **Policies** → Add a policy: name `Editors`, action **Allow**, Include → **Emails** (each
     editor's address). Then on the Worker's Access tab, search for `Editors` and add it.
   - **Apply Access.** Opening the address in a private window should show "Sign in ・ Cloudflare Access".
   On the Worker's **Domains** tab, the **Preview** URL row can be switched off; it is not needed.
5. Worker → **Settings** → **Builds** → **Deploy Hooks** → name `daily`, branch
   `claude/blissful-hopper-e7hb76` → **Create**. Copy the URL into GitHub: repository
   **Settings** → **Secrets and variables** → **Actions** → new secret `CF_DEPLOY_HOOK_PREVIEW`.
   Treat the URL like a password. GitHub runs the daily job from `main` only, so it starts at launch.
6. **Notifications** → **Add** → Workers Builds failure (or the closest "build failed" alert) → your email.

## 2. Live site (at launch, with your go-ahead)

Do not start this until the launch checklist is done. It is the step that replaces the Lovable site.

1. Merge the website branch into `main`.
2. Create a second Worker the same way, with these differences:

   | Setting | Value |
   | --- | --- |
   | Worker name | `dine-greenville` |
   | Production branch | `main` |
   | Build command | `npm run build` |
   | Deploy command | `npx wrangler deploy` |
   | Build variable | `PUBLIC_GSC_VERIFICATION` = the Google Search Console code |

   The Jotform and Rybbit settings are already in `.env.production`. Both the preview and the
   live site send entries to the same two Jotform forms; analytics run on the live site only.
3. Add a deploy hook and save it as GitHub secret `CF_DEPLOY_HOOK_PRODUCTION`.
4. Change the preview Worker's production branch (and its deploy hook) to `main`.
5. Live Worker → **Settings** → **Domains & Routes** → **Add** → **Custom domain** →
   `www.dine-greenville.info`. This changes DNS and takes the Lovable site off the address.
   Then add a redirect rule: `dine-greenville.info/*` → `https://www.dine-greenville.info/${1}`, 301.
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
npx wrangler dev --env preview   # serve dist/ through the Worker, with redirects, at localhost:8787
```
