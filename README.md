# dine-greenville-site

New website for DINE | VINE greenville (www.dine-greenville.info). Astro, static output, hosted on Cloudflare Pages.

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
