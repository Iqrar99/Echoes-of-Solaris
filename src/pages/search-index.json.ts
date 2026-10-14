import type { APIRoute } from 'astro';

import { getSchedule } from '@/data/schedule';
import type { SearchItem } from '@/lib/search';

/** Static search index for header autocomplete and /search. Drafts are excluded in production by getSchedule. */
export const GET: APIRoute = async () => {
  const { entries } = await getSchedule();
  const items: SearchItem[] = entries.map(({ title, originalTitle, section, href, introduction }) => ({
    title,
    originalTitle,
    section,
    href,
    introduction,
  }));
  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
