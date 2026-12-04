import { getCollection, type CollectionEntry } from 'astro:content';
import { isPreview } from './env';

export type Story = CollectionEntry<'stories'>;
export type Issue = CollectionEntry<'issues'>;

/** Production shows Published only. The preview site shows drafts too. */
export const isVisible = (e: { data: { status: string } }) => isPreview || e.data.status === 'published';

export const storyUrl = (id: string) => `/stories/${id}`;

export async function getIssues(): Promise<Issue[]> {
  const all = (await getCollection('issues')).filter(isVisible);
  return all.sort((a, b) => b.data.sortDate.localeCompare(a.data.sortDate));
}

/** Visible stories, newest issue first, in the order the issue lists them. */
export async function getStories(): Promise<Story[]> {
  const stories = (await getCollection('stories')).filter(isVisible);
  const issues = await getCollection('issues');
  const issueRank = new Map(
    issues
      .sort((a, b) => b.data.sortDate.localeCompare(a.data.sortDate))
      .map((i, n) => [i.data.issue, n] as const),
  );
  const orderInIssue = (s: Story) => {
    const issue = issues.find((i) => i.data.issue === s.data.issue);
    const list = issue ? [...issue.data.stories, ...issue.data.sponsored] : [];
    const n = list.indexOf(s.id);
    return n === -1 ? 999 : n;
  };
  return stories.sort((a, b) => {
    const byIssue = (issueRank.get(a.data.issue) ?? 99) - (issueRank.get(b.data.issue) ?? 99);
    if (byIssue) return byIssue;
    const byDate = b.data.date.localeCompare(a.data.date);
    return orderInIssue(a) - orderInIssue(b) || byDate;
  });
}

/** Related stories: the editor's picks first, then the same issue, then the same brand. Sponsored never fills in. */
export function relatedTo(story: Story, all: Story[], count = 3): Story[] {
  const pool = all.filter((s) => s.id !== story.id);
  const picked = story.data.related.map((id) => pool.find((s) => s.id === id)).filter((s): s is Story => !!s);
  const editorial = pool.filter((s) => !s.data.sponsored && !picked.includes(s));
  const sameIssue = editorial.filter((s) => s.data.issue === story.data.issue);
  const sameBrand = editorial.filter((s) => s.data.brand === story.data.brand && !sameIssue.includes(s));
  return [...picked, ...sameIssue, ...sameBrand].slice(0, count);
}

/** Placeholder markers that must never reach the production site. */
export const PLACEHOLDER_RE = /\[(PLACEHOLDER|PHOTO CREDIT|PUBLISH DATE|SPONSOR)\]|\[CONFIRM/;
