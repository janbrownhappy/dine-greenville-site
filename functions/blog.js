// Cloudflare Pages Function for /blog on the old site.
//   /blog?blogPost=<old slug>  -> 301 to the story's new address
//   /blog?blogCategory=...     -> 301 to /dine
//   /blog                      -> 301 to /stories
// Runs only for /blog, so it uses a tiny part of the free Functions allowance.
const POSTS = {
  "inside-duke's-mayonnaise:-a-century-old-southern-secret,-still-made-with-soul": 'inside-dukes-mayonnaise',
  'glazed-&-amazed': 'glazed-and-amazed-upstate-doughnuts',
  'lili-&-koko': 'lili-and-koko-mauldin',
  'a-feast-of-change': 'paris-mountain-supper-club',
  'from-tide-to-table': 'from-tide-to-table-greenville-seafood',
  'six-&-twenty-distillery:-where-legend,-craft,-and-unshakable-passion-collide': 'six-and-twenty-distillery',
  'sip-worthy': 'sip-worthy-upstate-breweries',
};

export function onRequest({ request }) {
  const url = new URL(request.url);
  const post = url.searchParams.get('blogPost');
  let to = '/stories';
  if (post) to = POSTS[post.toLowerCase()] ? `/stories/${POSTS[post.toLowerCase()]}` : '/stories';
  else if (url.searchParams.has('blogCategory') || url.searchParams.has('blogTag')) to = '/dine';
  return Response.redirect(new URL(to, url.origin).href, 301);
}
