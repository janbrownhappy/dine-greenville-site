// The preview site (drafts, noindex) sets PUBLIC_SITE_ENV=preview at build time.
export const isPreview = import.meta.env.PUBLIC_SITE_ENV === 'preview';
