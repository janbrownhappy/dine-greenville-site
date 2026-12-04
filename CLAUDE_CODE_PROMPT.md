# Build the new DINE | VINE greenville website

You are building a replacement for https://www.dine-greenville.info, a Greenville, SC print and online magazine (DINE: dining. VINE: arts and culture). The current site is built on Lovable. It looks dated and ranks poorly. The new site must look like a polished local magazine, work on every screen size, and be built so search engines and AI answer engines can read and cite it.

## Files in this folder
- `content/posts/*.md`: eight stories from VINE Winter 26/27, with front matter
- `content/events.json`: event listings (check `verified` before publishing)
- `images/stories/`, `images/ads/`: temporary images and advertiser logos
- `reference/*.html`: static mockups of the homepage and one story. Use them for look and content order, not as production code

## How to work
1. Read everything here first. Then show me a short plan and wait for my OK.
2. Build in the phases below. Commit after each phase and show me screenshots.
3. Do not deploy to production, change DNS, or touch the live Lovable site without my explicit approval.
4. Do not invent facts, quotes, prices, circulation numbers, events, credits or sponsors. Leave `[PLACEHOLDER]` text and list it for me.
5. Do not rewrite story text beyond obvious typos. Tell me about anything you change.

## Stack
- Astro with TypeScript, static output, content collections with a typed schema
- Plain CSS with design tokens (or Tailwind if you give a reason)
- Minimal JavaScript. Story text must be in the HTML without running scripts
- Cloudflare Pages for preview and hosting
- All content lives as Markdown and JSON files in a GitHub repository, edited through the editor below. A person who never uses Git or a terminal must be able to publish

## Simple editor (required)
Use Pages CMS (https://pagescms.org, docs at https://pagescms.org/docs/). Read the current docs before configuring it; do not build a custom admin.
- Configure `.pages.yml` with forms for: stories, events, guides, advertisers and sponsor slots, issues and flipbook links, pickup locations, homepage (hero issue, featured stories, spotlight quote) and site settings (phone, email, social links)
- Plain-English field labels with short help text. Required fields: title, section, author, date, dek, image, alt text, photo credit, short answer, SEO title, meta description
- Rich-text editor for story bodies. Dropdowns for brand (DINE or VINE) and section. Repeating fields for key facts and common questions
- Fill the URL slug automatically for new stories. Warn editors that changing a published URL needs a redirect
- Every item has a Draft or Published status, with new items starting as Draft. Production shows Published only. A separate password-protected, `noindex` preview site shows drafts and rebuilds after each save
- Editors upload full-size photos; the build resizes and converts them. Test a large phone photo
- If a save breaks the production build, the last good version stays live and I get an email naming the file and field. The preview site must show the same error in plain words
- Editors are invited by email and need no GitHub account. I am the manager, signing in with GitHub. Give me the exact setup steps, and tell me before anything needs a paid plan
- Write `EDITOR_GUIDE.md`, two pages at most: add a story, add an event, swap the homepage issue, preview, publish, unpublish, fix a mistake

## Look
- Fonts: Playfair Display (headlines), Source Sans 3 (body). Self-host them
- Colors: deep green #12342c, cream #f7f2e6, burgundy #7a1f35, dark burgundy #4d1522, gold #f0d599, tan #ede5d0, ink #17211d, muted #45504b
- Large photography, generous space, clear section breaks. No stock-template look, no carousels, no pop-ups

## Responsive design (required)
- Mobile first. Test at 360, 390, 430, 768, 1024, 1280, 1440 and 1920 px, plus phone landscape
- No horizontal scrolling at any width, including long URLs and email addresses
- Fluid type and spacing with `clamp()`. Body text at least 17px on phones. Story text measure about 65–75 characters
- CSS grid for story cards: 1 column on phones, 2 on tablets, 3–4 on desktop
- Navigation: full links on desktop; an accessible menu button on phones (keyboard usable, closes on Escape, correct aria-expanded)
- Hero stacks on phones with the headline visible without scrolling
- Tap targets at least 44x44px. Nothing depends on hover
- Images: AVIF/WebP, `srcset` and `sizes`, set width and height, lazy-load below the fold, set a focal point so faces are not cropped. Never crop out a photo credit
- Flipbook and map embeds must scale to the container and load only when needed
- Respect `prefers-reduced-motion`. Meet WCAG 2.2 AA for contrast, focus states, headings and labels

## Pages
- `/` Home: latest issue hero (VINE Winter 26/27), issue stories, upcoming events, guides, spotlight quote, advertisers, newsletter, pickup locations
- `/stories` and `/stories/[slug]`
- `/dine` and `/vine` section pages
- `/guides` and `/guides/[slug]`: templates for Best Brunch, Happy Hour, Downtown Dining, Winter Gifts, each with an optional "Presented by" sponsor slot. Keep unfinished guides as drafts, out of navigation and sitemap
- `/events`: upcoming first; past events drop off the upcoming list automatically. Rebuild daily so this works on a static site
- `/magazine`: issue archive with flipbook links (ask me for the Publuu URLs)
- `/pickup-locations`: searchable list from a data file (ask me for the list; the current claim is 250+ locations)
- `/advertise`: what an advertiser gets, placements, and an inquiry form. No rates or audience numbers unless I supply them
- `/about`, `/contact`, `/faq`, `/privacy`, `/terms`, 404

## Story template
Breadcrumb, section label, H1, dek, byline, publish date, hero image with credit, "The short answer" box, key facts, body, disclosure when present, common questions, related stories, newsletter signup. One sponsor slot, clearly labeled.

## SEO, AEO and GEO
- Unique title, meta description, canonical, Open Graph and social image on every page
- JSON-LD that matches visible content: Organization and WebSite sitewide; Article and BreadcrumbList on stories; FAQPage where questions show on the page; Event only for verified events with date and venue; LocalBusiness types for businesses with a confirmed address
- Clean semantic HTML, one H1 per page, question-style subheads where they fit
- XML sitemap, RSS feed, robots.txt
- Allow search and AI crawlers (Googlebot, Bingbot, OAI-SearchBot, GPTBot, PerplexityBot, ClaudeBot, Google-Extended). Show me the robots.txt, and remind me to check Cloudflare bot settings
- Name, address, phone and email consistent everywhere, from one config file
- Internal links between stories, guides and events
- Redirects: crawl the live site and its sitemap, list every existing URL, and give me a 301 map before launch. Move existing blog posts across; flag any you cannot retrieve

## Forms and tracking
- Newsletter and advertiser forms through a provider set by environment variables. Ask me which one. No secrets in the repo. Include spam protection and clear success and error states
- Privacy-friendly analytics, with events for newsletter signup, advertiser inquiry, flipbook open and sponsor clicks. Prepare Google Search Console verification

## Publishing guardrail
Add a check that fails the production build if any published page contains `[PLACEHOLDER]`, `[PHOTO CREDIT]`, `[PUBLISH DATE]`, `[CONFIRM` or `[SPONSOR]`. Preview builds may show them, and must be `noindex`.

## Contact details
- Phone on current website: 864-567-9248 (the print masthead shows 864.693.3463; ask me which to use)
- Email: info@dine-greenville.info
- Domain: www.dine-greenville.info

## Phases
1. Setup, design tokens, layout, header, footer
2. Content schema, story template, the eight stories, `.pages.yml` editor setup
3. Home, section pages, events
4. Remaining pages and forms
5. SEO, schema, sitemap, redirects
6. QA and preview deploy

## Done means
- Playwright screenshots at every width above for home, a story, events and advertise, with an automated test for horizontal overflow
- Lighthouse mobile on the preview: Performance 90+, Accessibility 95+, SEO 100, Best Practices 95+
- LCP under 2.5s and CLS under 0.1 in lab tests
- Structured data validates; no broken links
- An editor test: I invite a second email address, add a story and an event as that editor, preview and publish both, without touching Git
- A launch checklist listing placeholders, missing images and credits, redirects, and decisions you need from me
