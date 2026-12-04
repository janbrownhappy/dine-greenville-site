// Sends custom events to whichever privacy-friendly analytics script is loaded
// (Plausible, Umami or Rybbit). Does nothing if none is configured.
type W = Window & {
  plausible?: (name: string, opts?: { props?: Record<string, string> }) => void;
  umami?: { track: (name: string, data?: Record<string, string>) => void };
  rybbit?: { event: (name: string, data?: Record<string, string>) => void };
};

export function track(name: string, props: Record<string, string> = {}) {
  const w = window as W;
  try {
    if (w.plausible) w.plausible(name, { props });
    else if (w.umami) w.umami.track(name, props);
    else if (w.rybbit) w.rybbit.event(name, props);
  } catch { /* analytics must never break the page */ }
}

// Clicks on anything marked data-analytics: flipbook opens and sponsor clicks.
const NAMES: Record<string, string> = { 'flipbook-open': 'Flipbook open', 'sponsor-click': 'Sponsor click' };
document.addEventListener('click', (e) => {
  const el = (e.target as Element | null)?.closest<HTMLElement>('[data-analytics]');
  if (!el || el.tagName === 'FORM') return;
  const name = NAMES[el.dataset.analytics ?? ''];
  if (!name) return;
  const props: Record<string, string> = {};
  if (el.dataset.issue) props.issue = el.dataset.issue;
  if (el.dataset.sponsor) props.sponsor = el.dataset.sponsor;
  if (el instanceof HTMLAnchorElement) props.url = el.href;
  track(name, props);
});
