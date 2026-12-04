const ISO = /^\d{4}-\d{2}-\d{2}/;

export const isRealDate = (v: string) => ISO.test(v) && !Number.isNaN(Date.parse(v.slice(0, 10)));

/** "2026-12-11" -> "December 11, 2026". Placeholders pass through unchanged (preview only). */
export function formatDate(v: string, opts: Intl.DateTimeFormatOptions = { month: 'long', day: 'numeric', year: 'numeric' }) {
  if (!isRealDate(v)) return v;
  const [y, m, d] = v.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });
}

/** Today's date in Greenville, as YYYY-MM-DD. */
export function todayInGreenville(now = new Date()) {
  // SITE_TODAY=YYYY-MM-DD lets tests build the site as if it were another day.
  const override = typeof process !== 'undefined' ? process.env.SITE_TODAY : undefined;
  if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) return override;
  return now.toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
}
