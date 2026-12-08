import { describe, expect, it } from 'vitest';
import {
  EMPTY_PROGRESS,
  clampIndex,
  parseProgress,
  serializeProgress,
} from './progress';

describe('clampIndex', () => {
  it('keeps a position that points at a real card', () => {
    expect(clampIndex(7, 50)).toBe(7);
  });

  it('pulls a position past the end back to the last card', () => {
    expect(clampIndex(999, 50)).toBe(49);
  });

  it('rejects negative positions and junk totals', () => {
    expect(clampIndex(-3, 50)).toBe(0);
    expect(clampIndex(4, 0)).toBe(0);
    expect(clampIndex(Number.NaN, 50)).toBe(0);
  });
});

describe('parseProgress', () => {
  it('returns the empty progress for missing or unreadable storage', () => {
    expect(parseProgress(null, 50)).toEqual(EMPTY_PROGRESS);
    expect(parseProgress('not json', 50)).toEqual(EMPTY_PROGRESS);
    expect(parseProgress('[]', 50)).toEqual(EMPTY_PROGRESS);
  });

  it('restores index and seen count', () => {
    expect(parseProgress('{"index":12,"seen":9}', 50)).toEqual({ index: 12, seen: 9 });
  });

  it('clamps a stored index from a longer deck', () => {
    expect(parseProgress('{"index":80,"seen":4}', 50).index).toBe(49);
  });

  it('ignores wrong types field by field', () => {
    expect(parseProgress('{"index":"7","seen":3}', 50)).toEqual({ index: 0, seen: 3 });
    expect(parseProgress('{"index":7,"seen":-2}', 50)).toEqual({ index: 7, seen: 0 });
  });
});

describe('serializeProgress', () => {
  it('round-trips through parseProgress', () => {
    const stored = serializeProgress({ index: 21, seen: 15 });
    expect(parseProgress(stored, 50)).toEqual({ index: 21, seen: 15 });
  });
});
