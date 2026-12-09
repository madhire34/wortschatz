'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getStorageKey, parseProgress, serializeProgress } from '@/lib/progress';
import { withArticle, type Word } from '@/lib/words';

interface DeckProps {
  words: Word[];
  level?: string;
  tags?: string[];
}

export default function Deck({ words, level = '', tags = [] }: DeckProps) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [seen, setSeen] = useState(0);
  const [restored, setRestored] = useState(false);

  const storageKey = useMemo(() => getStorageKey(level, tags), [level, tags]);

  const word = words[index];
  const total = words.length;

  const next = useCallback(() => {
    setIndex((i) => {
      const moved = i + 1 >= words.length ? 0 : i + 1;
      if (moved === 0) setSeen(0);
      return moved;
    });
    setRevealed(false);
  }, [words.length]);

  const previous = useCallback(() => {
    setIndex((i) => (i - 1 + words.length) % words.length);
    setRevealed(false);
  }, [words.length]);

  const reveal = useCallback(() => {
    setRevealed((r) => {
      if (!r) setSeen((s) => s + 1);
      return !r;
    });
  }, []);

  useEffect(() => {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(storageKey);
    } catch {
      raw = null;
    }
    const saved = parseProgress(raw, words.length);
    setIndex(saved.index);
    setSeen(saved.seen);
    setRestored(true);
  }, [words.length, storageKey]);

  // Only write back after the stored position has been read, so the first
  // render of a returning visit cannot overwrite it with card 1.
  useEffect(() => {
    if (!restored) return;
    try {
      window.localStorage.setItem(storageKey, serializeProgress({ index, seen }));
    } catch {
      // Private browsing or a full quota — the deck still works without memory.
    }
  }, [index, seen, restored, storageKey]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        reveal();
      }
      if (event.key === 'ArrowRight') next();
      if (event.key === 'ArrowLeft') previous();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, previous, reveal]);

  const progress = useMemo(
    () => Math.round(((index + (revealed ? 1 : 0)) / total) * 100),
    [index, revealed, total]
  );

  if (!word) {
    return (
      <div className="rounded-2xl border border-ink/10 bg-white p-10 text-center">
        <p className="text-ink/60">Keine Karten für diese Filter.</p>
        <p className="mt-2 text-sm text-ink/40">Versuche andere Filter oder setze sie zurück.</p>
      </div>
    );
  }

  return (
    <section className="mx-auto w-full max-w-2xl">
      <div className="mb-5 flex items-center justify-between text-sm text-ink/60">
        <span>
          Karte {index + 1} von {total}
        </span>
        <span>{seen} aufgedeckt</span>
      </div>

      <div className="mb-6 h-1 w-full overflow-hidden rounded-full bg-ink/10">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-300"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Fortschritt"
        />
      </div>

      <button
        type="button"
        onClick={reveal}
        aria-expanded={revealed}
        className="group relative block w-full rounded-2xl border border-ink/10 bg-white p-10 text-left shadow-[0_18px_40px_-24px_rgba(18,22,31,0.45)] transition hover:-translate-y-0.5 hover:shadow-[0_24px_50px_-24px_rgba(18,22,31,0.5)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <p className="mb-6 text-xs font-semibold uppercase tracking-[0.18em] text-accent">
          {word.level} · {word.tags.join(' · ')}
        </p>

        <p className="font-display text-4xl leading-tight text-ink sm:text-5xl">
          {withArticle(word)}
        </p>

        <div className="relative mt-7 min-h-[7rem]">
          <div className="card-face space-y-3 text-lg" data-visible={revealed}>
            <p className="text-warm">
              Plural: <span className="text-ink">{word.plural}</span>
            </p>
            <p>
              <span className="text-ink/50">English:</span> {word.en}
            </p>
            <p className="border-l-2 border-accent/40 pl-4 text-base italic text-ink/70">
              {word.example}
            </p>
          </div>

          <p
            className="card-face absolute inset-0 flex items-start pt-1 text-sm text-ink/40"
            data-visible={!revealed}
          >
            Klicken oder Leertaste drücken, um die Antwort zu zeigen
          </p>
        </div>

        <span className="pointer-events-none absolute right-6 top-6 text-xs text-ink/30">
          {revealed ? 'Antwort' : 'Frage'}
        </span>
      </button>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={previous}
          className="rounded-lg border border-ink/15 px-4 py-2 text-sm text-ink/70 transition hover:border-ink/30 hover:text-ink"
        >
          ← Zurück
        </button>

        <p className="hidden text-xs text-ink/40 sm:block">
          Leertaste: umdrehen · ← → : blättern
        </p>

        <button
          type="button"
          onClick={next}
          className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-paper transition hover:bg-accent/90"
        >
          Weiter →
        </button>
      </div>
    </section>
  );
}
