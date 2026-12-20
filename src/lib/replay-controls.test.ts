import { describe, expect, it } from 'vitest';
import { chapterIndexAt, liveAnnouncement, resolveReplayStartIndex, sliderIndexFromClientX, stepChapter } from './replay-controls';

const chapters = [
  { i: 0, n: '1', title: 'Scaffolding' },
  { i: 12, n: '2', title: 'Content' },
  { i: 25, n: '3', title: 'Direction' },
];

describe('chapterIndexAt', () => {
  it('finds the chapter containing the current sequence index', () => {
    expect(chapterIndexAt(chapters, 0)).toBe(0);
    expect(chapterIndexAt(chapters, 11)).toBe(0);
    expect(chapterIndexAt(chapters, 12)).toBe(1);
    expect(chapterIndexAt(chapters, 99)).toBe(2);
  });

  it('returns -1 for an empty chapter list', () => {
    expect(chapterIndexAt([], 0)).toBe(-1);
  });
});

describe('stepChapter', () => {
  it('moves to next and previous chapter start indices and clamps at bounds', () => {
    expect(stepChapter(chapters, 5, 1)).toBe(12);
    expect(stepChapter(chapters, 12, 1)).toBe(25);
    expect(stepChapter(chapters, 25, 1)).toBe(25);
    expect(stepChapter(chapters, 20, -1)).toBe(0);
    expect(stepChapter(chapters, 0, -1)).toBe(0);
  });

  it('returns 0 when chapter list is empty', () => {
    expect(stepChapter([], 5, 1)).toBe(0);
  });
});

describe('sliderIndexFromClientX', () => {
  it('maps pointer x to a clamped item index across bounds', () => {
    expect(sliderIndexFromClientX(100, 100, 200, 50)).toBe(0);
    expect(sliderIndexFromClientX(200, 100, 200, 50)).toBe(25);
    expect(sliderIndexFromClientX(300, 100, 200, 50)).toBe(49);
    expect(sliderIndexFromClientX(50, 100, 200, 50)).toBe(0);
    expect(sliderIndexFromClientX(450, 100, 200, 50)).toBe(49);
  });

  it('handles zero-width tracks or empty lists safely', () => {
    expect(sliderIndexFromClientX(150, 100, 0, 50)).toBe(0);
    expect(sliderIndexFromClientX(150, 100, 200, 0)).toBe(0);
  });
});

describe('liveAnnouncement', () => {
  it('announces chapter transitions only when the chapter changes', () => {
    expect(liveAnnouncement({ prevChapter: '', nextChapter: 'Chapter 1: Scaffolding' })).toBe('Chapter 1: Scaffolding');
    expect(liveAnnouncement({ prevChapter: 'Chapter 1: Scaffolding', nextChapter: 'Chapter 1: Scaffolding' })).toBeNull();
    expect(liveAnnouncement({ prevChapter: 'Chapter 1: Scaffolding', nextChapter: 'Chapter 2: Content' })).toBe('Chapter 2: Content');
  });

  it('prefers explicit mode announcements when supplied', () => {
    expect(liveAnnouncement({ prevChapter: 'Chapter 1', nextChapter: 'Chapter 1', modeText: 'Paused. Browsing the full transcript.' })).toBe(
      'Paused. Browsing the full transcript.',
    );
  });
});

describe('resolveReplayStartIndex', () => {
  it('preserves an explicit browse-mode target even when firstInView returns 0', () => {
    expect(resolveReplayStartIndex(12, 0)).toBe(12);
    expect(resolveReplayStartIndex(0, 8)).toBe(0);
  });

  it('falls back to firstInView when no explicit target was selected', () => {
    expect(resolveReplayStartIndex(null, 8)).toBe(8);
  });
});
