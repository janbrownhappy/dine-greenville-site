# Launch checklist

Everything below must be done before the live site replaces dine-greenville.info. The live build
refuses to publish while any placeholder remains, so nothing here can slip through by accident.
Status as of 2026-12-04.

## Decisions needed from you

- [x] **Jotform:** the site posts to your existing newsletter and Advertising Inquiry forms (`.env.production`).
- [x] **Jotform thank-you page:** in each form's Settings → Thank You Page, redirect to the site (for visitors without JavaScript).
- [x] **Advertise form:** the website does not ask for a budget. The Jotform "Budget Range" question is optional (changed 2026-12-04) and must stay that way.
- [ ] **Test entry:** after the preview is live, submit each form once and check the entry in Jotform.
- [x] **Rybbit:** site ID 18926 set in `.env.production`. After launch, check that visits appear in Rybbit.
- [ ] **Google Search Console:** verification code for `PUBLIC_GSC_VERIFICATION`.
- [ ] **Pickup locations:** the list (business, address, town, ZIP), and approval of the "250+" claim (`content/settings/home.json`, `content/pages/advertise.md`).
- [ ] **Flipbook (Publuu) links:** Winter 26/27 and Fall 2026, plus the Winter volume number (`content/issues/`).
- [ ] **DINE-madness:** bring it back, or keep the redirect to the homepage.
- [ ] **Logo file** (PNG or JPG, at least 112px square) for Google's publisher logo.
- [ ] **Privacy and Terms:** legal review of the two outline pages. They currently say so at the top.
- [ ] **Advertise page:** anything else included in packages (social posts, newsletter mentions), or remove that line.

## Disclosures and approvals

- [ ] Sponsored disclosure wording on 7 Winter stories marked `[CONFIRM WORDING]` (Sandpiper Agency presenting partner).
- [ ] Jeff Lynch Appliance & TV Center: web run included in the buy, and the price-guarantee wording still current.
- [ ] Poppy's Garden: parent or guardian approval for web use (story and photos show minors).
- [ ] Fall 2026 cover shows a minor: approval for web use.
- [ ] Duke's Mayonnaise (old blog): was it paid or affiliate? If so, label it sponsored.
- [ ] Lili & Koko and Sip Worthy: they feature businesses at Bridgeway Station, an advertiser. Disclosure needed?
- [ ] Meet the Editor: one clause flagged `[CONFIRM]` in the story.
- [ ] Veteran-owned badge on About: OK to use? Team list current?
- [ ] Advertisers: every advertiser has **Approved for web** off. Turn it on only for ads cleared for the website. Triumph and Fall for Greenville ads are out of date.

## Content to finish

- [ ] **Publish dates** on 14 stories (`[PUBLISH DATE]`).
- [ ] **Photo credits** on 9 stories plus the About collage (`[PHOTO CREDIT]`).
- [ ] **Other `[CONFIRM]` items** in: Indie Craft Parade (2), Max DiNatale (3), Nigel Butler (1), Poppy's Garden (1), Fall 2026 issue (1).
- [ ] **7 stories moved from the old blog**: upload each lead photo (the preview shows the image address), then add alt text, credit, search title, search description and short answer. Publish them so their redirects do not land on a 404.
- [ ] **Events**: 3 events still need confirming (Park After Dark, Six & Twenty distillery tour, New Realm music mashup); SnowBRAWL needs its description.
- [ ] **Guides**: Best Brunch, Happy Hour, Downtown Dining and Winter Gifts are empty templates. They stay hidden until published.
- [ ] **Search titles** over 60 characters on 5 stories (warnings only): Jordan Surrett, Josh White, Maymont, Trans-Siberian Orchestra, Gift Edit.
- [ ] Roller Derby: "If from the sidelines sparks something" may be missing a word (not changed).
- [ ] Fall cover and community collage still show printer crop marks. Replace with clean files.
- [ ] Hero copy on the homepage came from the mockup. Confirm it.

## Photos that are small

These lead photos are under 1,200px wide. They display sharp at their real size (never stretched),
but larger originals would look better on big screens:

| Story | Size |
| --- | --- |
| Max DiNatale | 404 × 511 |
| Jeff Lynch (sponsored) | 527 × 371 |
| Indie Craft Parade | 544 × 441 |
| Gift Edit | 579 × 764 |
| Meet the Editor | 582 × 1260 |
| Neighborhood Cancer Connection | 631 × 663 |
| Maymont | 800 × 1061 |
| Roller Derby | 879 × 749 |
| Trans-Siberian Orchestra | 902 × 1108 |
| Jordan Surrett, Josh White, Nigel Butler | 1000 wide |
| Mr. 8, Poppy's Garden, Fall for Greenville | 1037 to 1127 wide |

Lib Ramos's inline photo is 152px wide. The default social share image (`public/og-default.jpg`) is a soft enlargement; a 1200 × 630 original would be better.

## Redirects

- [ ] Review the 301 map in `docs/REDIRECTS.md`.
- [ ] Add the bare-domain redirect rule in Cloudflare at launch.

## Technical checks (done, re-run before launch)

| Check | Result on 2026-12-04 |
| --- | --- |
| Layout at 360–1920 px and phone landscape, all 41 pages | Pass: no sideways scroll, text ≥ 17px, menu by keyboard, works without JavaScript |
| Accessibility (axe, WCAG 2.2 A/AA), all pages at phone and desktop width | Pass |
| Lighthouse mobile, preview build (home, story, events, advertise, about, guide) | Performance 100 (one story page 98 before fixes, now 100), Accessibility 100, Best Practices 100 |
| Lighthouse SEO | 100 on a live-mode build; the preview scores lower only because it is deliberately hidden from search |
| LCP / CLS (lab) | LCP 0.8–1.6 s, CLS 0 |
| Structured data | Valid; headlines, questions and events match the visible page |
| Broken links | None; all redirect targets exist |
| Events drop off after their last day | Pass (clock test) |
| Placeholder guardrail | Live build stops on the newsletter placeholder and "[CONFIRM 250+]" (expected) |

## Not yet done

- [ ] **Editor test**: invite a second email in Pages CMS, add a story and an event as that editor, preview, publish. Needs the preview site live first (`docs/DEPLOY.md` step 1) and your Pages CMS account.
- [x] Preview site deployed: https://dine-greenville-preview.dine-greenville-6e9.workers.dev (locked with Cloudflare Access, checked 2026-12-05).
- [ ] Add an `Editors` Access policy with each editor's email (see `docs/DEPLOY.md` step 1.4).
- [ ] Daily deploy hook saved as GitHub secret `CF_DEPLOY_HOOK_PREVIEW`.
- [ ] Lighthouse on the real preview URL (numbers above are from a local server).
- [ ] Confirm the Pages CMS configuration loads without errors (Pages CMS → the repository → Configuration).
