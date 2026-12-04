# dine-greenville-site

New website for DINE | VINE greenville (www.dine-greenville.info). Astro, static output, hosted on Cloudflare Pages.

## Run it locally
Requires Node 22.23.4 or newer (see `.nvmrc`).

    npm install
    npm run dev          # http://localhost:4321
    npm run build        # type-check and build to dist/
    npx astro preview    # serve the built site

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
