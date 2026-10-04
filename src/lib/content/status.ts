import type { ContentStatus } from '@/content/schemas';

/** Drafts are visible only when explicitly allowed (local development). */
export function isVisible(status: ContentStatus, includeDrafts: boolean): boolean {
  return status === 'published' || includeDrafts;
}

/** Whether draft content should be rendered in the current build. */
export const includeDrafts = import.meta.env.DEV;
