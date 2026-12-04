import { getCollection, type CollectionEntry } from 'astro:content';
import { isVisible } from './content';
import { isRealDate, todayInGreenville } from './dates';

export type Event = CollectionEntry<'events'>;

/** Last day an event runs (end date for multi-day events). */
export const lastDay = (e: Event) => (isRealDate(e.data.endDate) ? e.data.endDate : e.data.date);

/**
 * Splits visible events into upcoming (soonest first) and past (most recent first).
 * "Today" is the build date in Greenville; the site rebuilds every morning so events
 * drop off on their own. A small script on /events also hides any that ended since the last build.
 */
export async function getEvents(today = todayInGreenville()) {
  const all = (await getCollection('events')).filter(isVisible).filter((e) => isRealDate(e.data.date));
  const upcoming = all.filter((e) => lastDay(e) >= today).sort((a, b) => a.data.date.localeCompare(b.data.date));
  const past = all.filter((e) => lastDay(e) < today).sort((a, b) => b.data.date.localeCompare(a.data.date));
  return { upcoming, past };
}
