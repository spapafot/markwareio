import { getCollection, type CollectionEntry } from 'astro:content';

export type WorkEntry = CollectionEntry<'work'>;

/** Capability palette token for a project's accent. */
export function accentVar(accent: WorkEntry['data']['accent']): string {
  return `var(--color-cap-${accent})`;
}

/** Host shown under a card, without the scheme or a trailing slash. */
export function displayHost(url: string): string {
  return new URL(url).host.replace(/^www\./, '');
}

/** Published projects, in editorial order. Drafts never build. */
export async function getWork(): Promise<WorkEntry[]> {
  const entries = await getCollection('work', ({ data }) => !data.draft);
  return entries.sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

export async function getFeaturedWork(): Promise<WorkEntry[]> {
  return (await getWork()).filter((entry) => entry.data.featured);
}
