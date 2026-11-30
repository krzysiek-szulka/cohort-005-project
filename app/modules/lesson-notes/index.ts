import { describeDraft, type NoteDraftStatus } from "./lib/draft";

export type { NoteDraftStatus };

/**
 * What the Lesson page shows about the Note the Student is typing: how long
 * it is against the limit, whether it differs from the saved Note, and
 * whether Save would be accepted.
 */
export function noteDraftStatus(
  draft: string,
  savedBody: string | null
): NoteDraftStatus {
  return describeDraft(draft, savedBody);
}
