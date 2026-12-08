/**
 * Scheduling for a single flashcard.
 *
 * A deliberately small SM-2 variant: a card carries an ease factor, an interval,
 * a repetition count and a lapse count. Four grades put the card back into the
 * queue at a computed distance. No database, no clock inside the maths — `now`
 * is always a parameter, which is what makes the tests deterministic.
 */

export const MIN_EASE = 1.3;
export const MAX_EASE = 2.8;
export const START_EASE = 2.5;
export const MAX_INTERVAL_DAYS = 365;

export const DAY_MS = 24 * 60 * 60 * 1000;

/** 0 = again, 1 = hard, 2 = good, 3 = easy. */
export type Grade = 0 | 1 | 2 | 3;

export const GRADES: readonly Grade[] = [0, 1, 2, 3];

export interface CardSchedule {
  ease: number;
  intervalDays: number;
  reps: number;
  lapses: number;
  dueISO: string;
}

export function newCard(now: Date = new Date()): CardSchedule {
  return {
    ease: START_EASE,
    intervalDays: 0,
    reps: 0,
    lapses: 0,
    dueISO: now.toISOString()
  };
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const round2 = (value: number): number => Math.round(value * 100) / 100;

function addDays(now: Date, days: number): string {
  return new Date(now.getTime() + days * DAY_MS).toISOString();
}

/**
 * Returns the next state of a card. Pure: the input is never mutated.
 */
export function schedule(
  card: CardSchedule,
  grade: Grade,
  now: Date = new Date()
): CardSchedule {
  if (grade === 0) {
    // A lapse wipes the interval, not the history.
    return {
      ease: round2(clamp(card.ease - 0.2, MIN_EASE, MAX_EASE)),
      intervalDays: 0,
      reps: 0,
      lapses: card.lapses + 1,
      dueISO: now.toISOString()
    };
  }

  const reps = card.reps + 1;

  let ease = card.ease;
  if (grade === 1) ease -= 0.15;
  if (grade === 3) ease += 0.15;
  ease = round2(clamp(ease, MIN_EASE, MAX_EASE));

  let intervalDays: number;
  if (reps === 1) {
    intervalDays = grade === 3 ? 4 : 1;
  } else if (reps === 2) {
    intervalDays = grade === 1 ? 2 : grade === 3 ? 7 : 3;
  } else {
    const growth = grade === 1 ? 1.2 : grade === 3 ? ease * 1.3 : ease;
    intervalDays = Math.round(card.intervalDays * growth);
  }

  intervalDays = clamp(intervalDays, 1, MAX_INTERVAL_DAYS);

  return {
    ease,
    intervalDays,
    reps,
    lapses: card.lapses,
    dueISO: addDays(now, intervalDays)
  };
}

export function isDue(card: CardSchedule, now: Date = new Date()): boolean {
  return new Date(card.dueISO).getTime() <= now.getTime();
}

/** Whole days between two instants, ignoring the time of day. */
export function daysBetween(from: Date, to: Date): number {
  const a = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const b = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((b - a) / DAY_MS);
}
