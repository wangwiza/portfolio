import type { CollectionEntry } from 'astro:content';
import { getArtifactOverview } from './content';

function toPlainText(value: string): string {
  return value
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function summarizeText(value: string, maxLength = 155): string {
  const plain = toPlainText(value);
  if (plain.length <= maxLength) return plain;

  const slice = plain.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[\s,;:.!?-]+$/, '')}…`;
}

export function getArtifactMetaDescription(
  artifact: CollectionEntry<'artifacts'>,
  maxLength = 155,
): string {
  const { title, sector, category } = artifact.data;
  const context = category === 'professional' ? artifact.data.position : sector;
  const overview = getArtifactOverview(artifact);
  const summary = toPlainText(overview || artifact.body || '');
  const prefix = context ? `${title} — ${context}: ` : `${title}: `;
  return summarizeText(`${prefix}${summary || `A ${sector} project by William Wang.`}`, maxLength);
}
