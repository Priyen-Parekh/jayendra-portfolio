import { getCollection } from 'astro:content';

/** Published articles, newest first. Drafts are only shown in `npm run dev`. */
export async function getInsights() {
  const all = await getCollection('insights', ({ data }) => import.meta.env.DEV || !data.draft);
  return all.sort((a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf());
}

export function readingMinutes(markdown: string) {
  const words = markdown.replace(/[#>*_`\-[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
