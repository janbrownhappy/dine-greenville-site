# 301 redirect map (old site → new site)

Crawled 2026-12-04 from the live sitemap (`/sitemap.xml`, 25 URLs) and the blog page (7 posts).
Path redirects live in `public/_redirects`. Old blog links use `?blogPost=...`, which
`_redirects` cannot match, so `functions/blog.js` (a Cloudflare Pages Function) handles `/blog`.

| Old URL | New URL | Note |
| --- | --- | --- |
| `/` | `/` | |
| `/about` | `/about` | Same path |
| `/contact` | `/contact` | Same path |
| `/faq` | `/faq` | Same path |
| `/terms` | `/terms` | Same path |
| `/events` | `/events` | Same path |
| `/privacy-policy` | `/privacy` | |
| `/advertising` | `/advertise` | |
| `/subscription` | `/#newsletter` | Newsletter signup on the homepage |
| `/archive` | `/magazine` | |
| `/current-issue` | `/magazine` | |
| `/locate` | `/pickup-locations` | |
| `/chefs` | `/dine` | Old page had no chef profiles loaded |
| `/recipes` | `/dine` | Old page showed "no recipes" |
| `/recipes/submit` | `/contact` | |
| `/kitchen`, `/kitchen/appliances`, `/kitchen/gadgets`, `/kitchen/cleanup` | `/dine` | |
| `/news` | `/stories` | Old page had no items loaded |
| `/photos` | `/stories` | |
| `/best-of`, `/best-of/*` (e.g. `/best-of/cheeseburger`) | `/guides` | Cheeseburger voting page had no content |
| `/dine-madness` | `/` | Bracket voting contest, not moved. **Decision needed** |
| `/instagram` | instagram.com/dine.greenville | |
| `/auth` | `/` | Old login page |
| `/blog` | `/stories` | Function |
| `/blog?blogCategory=...`, `/blog?blogTag=...` | `/dine` | Function |
| `/blog?blogPost=inside-duke's-mayonnaise:-a-century-old-southern-secret,-still-made-with-soul` | `/stories/inside-dukes-mayonnaise` | Function |
| `/blog?blogPost=glazed-&-amazed` | `/stories/glazed-and-amazed-upstate-doughnuts` | Function |
| `/blog?blogPost=lili-&-koko` | `/stories/lili-and-koko-mauldin` | Function |
| `/blog?blogPost=a-feast-of-change` | `/stories/paris-mountain-supper-club` | Function |
| `/blog?blogPost=from-tide-to-table` | `/stories/from-tide-to-table-greenville-seafood` | Function |
| `/blog?blogPost=six-&-twenty-distillery:-where-legend,-craft,-and-unshakable-passion-collide` | `/stories/six-and-twenty-distillery` | Function |
| `/blog?blogPost=sip-worthy` | `/stories/sip-worthy-upstate-breweries` | Function |

## Before launch

- The 7 moved blog posts are **drafts**. Publish them (after adding photos, search title,
  search description and short answer) or their redirects will land on a 404.
- Lead photos could not be downloaded automatically. Each post's editor note lists the image address.
- Add a Cloudflare redirect rule: `dine-greenville.info/*` → `https://www.dine-greenville.info/$1` (301).
  The old sitemap listed the bare domain.
- Check Cloudflare **Security → Bots / AI Crawl Control**. Cloudflare can block AI crawlers
  (GPTBot, ClaudeBot, PerplexityBot...) at the edge even though `robots.txt` allows them.
- After launch, submit `https://www.dine-greenville.info/sitemap.xml` in Google Search Console and
  Bing Webmaster Tools.
