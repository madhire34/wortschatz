export const STORAGE_KEY = 'wortschatz.progress.v1';

export interface DeckProgress {
  index: number;
  seen: number;
}

export const EMPTY_PROGRESS: DeckProgress = { index: 0, seen: 0 };

export function getStorageKey(level: string, tags: string[]): string {
  const tagStr = tags.sort().join(',');
  return `${STORAGE_KEY}.${level || 'all'}.${tagStr || 'all'}`;
}

/**
 * Keeps a stored position inside the deck. Anything that is not a finite
 * number, or points past the end, falls back to a safe card instead of
 * throwing — a stale localStorage entry must never break the page.
 */
export function clampIndex(value: number, total: number): number {
  if (!Number.isFinite(total) || total <= 0) return 0;
  if (!Number.isFinite(value)) return 0;
  const last = Math.trunc(total) - 1;
  const n = Math.trunc(value);
  if (n < 0) return 0;
  if (n > last) return last;
  return n;
}

export function parseProgress(raw: string | null, total: number): DeckProgress {
  if (!raw) return EMPTY_PROGRESS;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return EMPTY_PROGRESS;
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) return EMPTY_PROGRESS;

  const record = data as Record<string, unknown>;
  const index = typeof record.index === 'number' ? clampIndex(record.index, total) : 0;
  const seen =
    typeof record.seen === 'number' && Number.isFinite(record.seen) && record.seen > 0
      ? Math.trunc(record.seen)
      : 0;

  return { index, seen };
}

export function serializeProgress(progress: DeckProgress): string {
  return JSON.stringify({ index: progress.index, seen: progress.seen });
}
