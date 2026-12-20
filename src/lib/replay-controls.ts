/**
 * Pure control helpers for the session replay player (src/scripts/replay.ts).
 * Kept DOM-free so chapter navigation, slider scrubbing and screen-reader
 * announcements stay directly unit-tested.
 */
export interface ReplayChapterRef {
  i: number;
  n: string;
  title: string;
}

/** Index into `chapters` for the active sequence item `idx`, or -1 if empty. */
export function chapterIndexAt(chapters: readonly ReplayChapterRef[], idx: number): number {
  if (!chapters.length) return -1;
  let active = 0;
  for (let k = 0; k < chapters.length; k++) {
    if (chapters[k].i <= idx) active = k;
    else break;
  }
  return active;
}

/** Sequence index to jump to when stepping `delta` chapters (-1 prev, +1 next). */
export function stepChapter(chapters: readonly ReplayChapterRef[], idx: number, delta: -1 | 1): number {
  if (!chapters.length) return 0;
  const cur = chapterIndexAt(chapters, idx);
  const next = Math.max(0, Math.min(chapters.length - 1, cur + delta));
  return chapters[next].i;
}

/** Convert pointer clientX inside a track rect into a clamped [0, totalItems - 1] index. */
export function sliderIndexFromClientX(clientX: number, rectLeft: number, rectWidth: number, totalItems: number): number {
  if (rectWidth <= 0 || totalItems <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, (clientX - rectLeft) / rectWidth));
  return Math.max(0, Math.min(totalItems - 1, Math.round(ratio * totalItems)));
}

/**
 * Concise screen-reader announcement for `aria-live="polite"`.
 * Announces mode switches and chapter transitions only (never full message bodies).
 */
export function liveAnnouncement(opts: { prevChapter: string; nextChapter: string; modeText?: string }): string | null {
  if (opts.modeText) return opts.modeText;
  if (opts.nextChapter && opts.nextChapter !== opts.prevChapter) return opts.nextChapter;
  return null;
}

/** Preserve an explicit browse-mode chapter selection when re-entering player mode; fall back to viewport scan otherwise. */
export function resolveReplayStartIndex(explicitTarget: number | null, firstInViewIdx: number): number {
  return explicitTarget !== null ? explicitTarget : firstInViewIdx;
}
