import { getCollection, type CollectionEntry } from 'astro:content';

function isPublished({ data }: { data: { draft: boolean } }): boolean {
  return import.meta.env.PROD ? !data.draft : true;
}

export async function getJournalPosts(): Promise<CollectionEntry<'journal'>[]> {
  const posts = await getCollection('journal', isPublished);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getArtifacts(): Promise<CollectionEntry<'artifacts'>[]> {
  const artifacts = await getCollection('artifacts', isPublished);
  return artifacts.sort(
    (a, b) => (b.data.pubDate?.valueOf() ?? 0) - (a.data.pubDate?.valueOf() ?? 0),
  );
}
