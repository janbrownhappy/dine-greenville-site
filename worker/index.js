// Cloudflare Worker in front of the static site (wrangler.jsonc).
// Pages and files in dist/ are served directly, and public/_redirects handles the old site's
// simple links. This script only runs when no file matches, which here means:
//   /blog?blogPost=<old slug>  -> 301 to the story's new address
//   /blog?blogCategory=...     -> 301 to /dine
//   /blog                      -> 301 to /stories
//   anything else              -> the site's 404 page
const POSTS = {
  "inside-duke's-mayonnaise:-a-century-old-southern-secret,-still-made-with-soul": 'inside-dukes-mayonnaise',
  'glazed-&-amazed': 'glazed-and-amazed-upstate-doughnuts',
  'lili-&-koko': 'lili-and-koko-mauldin',
  'a-feast-of-change': 'paris-mountain-supper-club',
  'from-tide-to-table': 'from-tide-to-table-greenville-seafood',
  'six-&-twenty-distillery:-where-legend,-craft,-and-unshakable-passion-collide': 'six-and-twenty-distillery',
  'sip-worthy': 'sip-worthy-upstate-breweries',
};

export function blogRedirect(url) {
  const post = url.searchParams.get('blogPost');
  let to = '/stories';
  if (post) to = POSTS[post.toLowerCase()] ? `/stories/${POSTS[post.toLowerCase()]}` : '/stories';
  else if (url.searchParams.has('blogCategory') || url.searchParams.has('blogTag')) to = '/dine';
  return Response.redirect(new URL(to, url.origin).href, 301);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/blog' || url.pathname === '/blog/') return blogRedirect(url);
    // No file matched: the assets binding answers with the 404 page.
    return env.ASSETS.fetch(request);
  },
};
