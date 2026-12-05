# dine-greenville-site

New website for DINE | VINE greenville (www.dine-greenville.info). Astro, static output, hosted on Cloudflare Workers (static assets). See docs/DEPLOY.md.

## Run it locally
Requires Node 22.23.4 or newer (see `.nvmrc`).

    npm install
    npm run dev            # http://localhost:4321, shows drafts
    npm run build          # production: content check, type-check, build (Published only)
    npm run build:preview  # preview site: drafts shown, noindex, problems listed in a banner
    npm run check:content  # just the content check
    npx astro preview      # serve the built site

## Layout test
With the preview server running:

    PAGES=/,/404 npm run test:layout

Checks every required width (360 to 1920, plus phone landscape) for horizontal overflow and body text under 17px, tests the phone menu by keyboard, checks the menu works without JavaScript, and saves screenshots to `screenshots/`.

## Where things live
- `content/`: stories, events, issues, advertisers, settings (edited through Pages CMS)
- `content/settings/site.json`: name, email, phone, address, social links. The one place for contact details
- `images/`: full-size photos; the build resizes and converts them
- `src/styles/tokens.css`: colors, type scale, spacing
- `reference/`: static mockups used for look and content order only

## Content rules
- Only items with `status: published` reach the live site. `PUBLIC_SITE_ENV=preview` builds show drafts and are `noindex`.
- `scripts/check-content.mjs` blocks the production build on missing required fields, missing images, broken references, open review notes, or placeholders (`[PLACEHOLDER]`, `[PHOTO CREDIT]`, `[PUBLISH DATE]`, `[CONFIRM`, `[SPONSOR]`) in anything published.
- A story's web address is its file name: `content/posts/<name>.md` → `/stories/<name>`.
- Editor setup: `docs/SETUP-EDITOR.md`. Editor how-to: `EDITOR_GUIDE.md`.

## Environment variables

See `.env.example`. All are public build settings (no secrets) and live in `.env.production` (a Cloudflare build variable with the same name overrides it).

| Variable | What it does |
| --- | --- |
| `PUBLIC_SITE_ENV` | `preview` shows drafts, flags placeholders and adds noindex. Empty for production. |
| `PUBLIC_NEWSLETTER_ACTION`, `PUBLIC_NEWSLETTER_FIELDS`, `PUBLIC_NEWSLETTER_HIDDEN` | Jotform submit URL, field-name map and extra hidden fields for the newsletter form. Set in `.env.production`. |
| `PUBLIC_ADVERTISE_ACTION`, `PUBLIC_ADVERTISE_FIELDS`, `PUBLIC_ADVERTISE_HIDDEN` | Same for the advertising inquiry form. |
| `PUBLIC_TURNSTILE_SITE_KEY` | Optional Cloudflare Turnstile spam check on both forms. |
| `PUBLIC_ANALYTICS_PROVIDER`, `_SRC`, `_SITE_ID` | `rybbit` plus the Rybbit site ID. Never loads on preview. |
| `PUBLIC_GSC_VERIFICATION` | Google Search Console verification meta tag. |

Forms work without JavaScript (normal POST). With JavaScript they submit in place and show a success or error message. Spam protection: hidden honeypot field, a 3-second minimum fill time, and optional Turnstile.

Analytics events: `Newsletter signup`, `Advertiser inquiry`, `Flipbook open`, `Sponsor click`.

## Tests

- `BASE_URL=http://site.test PAGES=/,/about node tests/layout.cjs` checks the built `dist/` at 9 widths with no server needed.
- `node tests/events-clock.cjs` checks that past events drop off the events page.
