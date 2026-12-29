import { getCollection, type CollectionEntry } from 'astro:content';

// Maximum Markdown body length (excluding frontmatter). Keeps artifact content
// compact enough to fit the desktop preview stage at 1024x768 without scrolling.
export const MAX_ARTIFACT_CONTENT_LENGTH = 700;

function isPublished({ data }: { data: { draft: boolean } }): boolean {
  return import.meta.env.PROD ? !data.draft : true;
}

function assertArtifactContentLength(artifacts: CollectionEntry<'artifacts'>[]): void {
  const oversized = artifacts
    .map((artifact) => ({ id: artifact.id, length: artifact.body?.trim().length ?? 0 }))
    .filter(({ length }) => length > MAX_ARTIFACT_CONTENT_LENGTH);

  if (oversized.length === 0) return;

  const details = oversized.map(({ id, length }) => `${id} (${length})`).join(', ');
  throw new Error(
    `Artifact content exceeds MAX_ARTIFACT_CONTENT_LENGTH (${MAX_ARTIFACT_CONTENT_LENGTH} chars): ${details}`,
  );
}

export async function getJournalPosts(): Promise<CollectionEntry<'journal'>[]> {
  const posts = await getCollection('journal', isPublished);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getArtifacts(): Promise<CollectionEntry<'artifacts'>[]> {
  const artifacts = await getCollection('artifacts', isPublished);
  assertArtifactContentLength(artifacts);
  return artifacts.sort((a, b) => b.data.startDate.valueOf() - a.data.startDate.valueOf());
}
