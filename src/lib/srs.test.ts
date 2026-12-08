import { describe, expect, it } from 'vitest';
import {
  MAX_EASE,
  MAX_INTERVAL_DAYS,
  MIN_EASE,
  START_EASE,
  daysBetween,
  isDue,
  newCard,
  schedule,
  type CardSchedule,
  type Grade
} from './srs';

const NOW = new Date('2026-12-08T09:00:00.000Z');

function after(grades: Grade[], start: Date = NOW): CardSchedule {
  return grades.reduce<CardSchedule>(
    (card, grade) => schedule(card, grade, start),
    newCard(start)
  );
}

describe('newCard', () => {
  it('starts due immediately with a fresh ease factor', () => {
    const card = newCard(NOW);
    expect(card.ease).toBe(START_EASE);
    expect(card.reps).toBe(0);
    expect(card.lapses).toBe(0);
    expect(card.intervalDays).toBe(0);
    expect(isDue(card, NOW)).toBe(true);
  });
});

describe('good answers', () => {
  it('walks 1 day, 3 days, then multiplies by ease', () => {
    const first = after([2]);
    expect(first.intervalDays).toBe(1);

    const second = after([2, 2]);
    expect(second.intervalDays).toBe(3);

    const third = after([2, 2, 2]);
    expect(third.intervalDays).toBe(Math.round(3 * START_EASE));
  });

  it('sets the due date exactly interval days ahead', () => {
    const card = after([2, 2]);
    expect(daysBetween(NOW, new Date(card.dueISO))).toBe(3);
  });

  it('does not mutate the card it was given', () => {
    const card = newCard(NOW);
    const snapshot = { ...card };
    schedule(card, 2, NOW);
    expect(card).toEqual(snapshot);
  });
});

describe('again', () => {
  it('resets the repetition count and counts a lapse', () => {
    const card = after([2, 2, 0]);
    expect(card.reps).toBe(0);
    expect(card.intervalDays).toBe(0);
    expect(card.lapses).toBe(1);
    expect(isDue(card, NOW)).toBe(true);
  });

  it('lowers ease by 0.2 but never below the floor', () => {
    expect(after([0]).ease).toBe(2.3);
    const floored = after([0, 0, 0, 0, 0, 0, 0, 0]);
    expect(floored.ease).toBe(MIN_EASE);
  });
});

describe('hard and easy', () => {
  it('grows more slowly than good on hard', () => {
    const good = after([2, 2, 2]);
    const hard = after([2, 2, 1]);
    expect(hard.intervalDays).toBeLessThan(good.intervalDays);
    expect(hard.ease).toBeLessThan(START_EASE);
  });

  it('grows faster than good on easy', () => {
    const good = after([2, 2, 2]);
    const easy = after([2, 2, 3]);
    expect(easy.intervalDays).toBeGreaterThan(good.intervalDays);
    expect(easy.ease).toBeGreaterThan(START_EASE);
  });

  it('schedules the first easy answer four days out', () => {
    expect(after([3]).intervalDays).toBe(4);
  });

  it('never raises ease above the ceiling', () => {
    const card = after([3, 3, 3, 3, 3, 3, 3, 3, 3]);
    expect(card.ease).toBe(MAX_EASE);
  });
});

describe('invariants', () => {
  const grades: Grade[] = [0, 1, 2, 3];

  it('keeps the interval inside 0..365 for every sequence of length 4', () => {
    for (const a of grades) {
      for (const b of grades) {
        for (const c of grades) {
          for (const d of grades) {
            const card = after([a, b, c, d]);
            expect(card.intervalDays).toBeGreaterThanOrEqual(0);
            expect(card.intervalDays).toBeLessThanOrEqual(MAX_INTERVAL_DAYS);
            expect(card.ease).toBeGreaterThanOrEqual(MIN_EASE);
            expect(card.ease).toBeLessThanOrEqual(MAX_EASE);
            expect(Number.isNaN(new Date(card.dueISO).getTime())).toBe(false);
          }
        }
      }
    }
  });

  it('never schedules a due date in the past', () => {
    for (const a of grades) {
      for (const b of grades) {
        const card = after([a, b], NOW);
        expect(new Date(card.dueISO).getTime()).toBeGreaterThanOrEqual(NOW.getTime());
      }
    }
  });
});
