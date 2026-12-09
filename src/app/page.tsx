import Deck from '@/components/Deck';
import FilterBar from '@/components/FilterBar';
import { levels, words } from '@/lib/words';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

const TOTAL_DAYS = 30;

function DeckWithFilters() {
  const searchParams = useSearchParams();
  const selectedLevel = searchParams.get('level') || '';
  const selectedTags = searchParams.get('tags')?.split(',').filter(Boolean) || [];

  const filteredWords = words.filter((word) => {
    if (selectedLevel && word.level !== selectedLevel) return false;
    if (selectedTags.length > 0) {
      return selectedTags.some((tag) => word.tags.includes(tag));
    }
    return true;
  });

  return <Deck words={filteredWords} level={selectedLevel} tags={selectedTags} />;
}

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-6 py-10 sm:py-14">
      <header className="mb-10">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
            Wortschatz
          </p>
          <p className="text-xs text-ink/40">Tag 3 / {TOTAL_DAYS}</p>
        </div>
        <h1 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
          Deutsch lernen, eine Karte pro Minute.
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink/60">
          {words.length} Wörter, Niveau {levels.join(' · ')}. Ich baue diese App selbst, weil ich
          täglich Deutsch lerne — und weil ein Projekt, das man wirklich benutzt, mehr zeigt als
          eine Demo.
        </p>
      </header>

      <Suspense fallback={<div className="mb-6 h-20 animate-pulse rounded-lg bg-ink/5" />}>
        <FilterBar />
      </Suspense>

      <Suspense fallback={<div className="h-96 animate-pulse rounded-lg bg-ink/5" />}>
        <DeckWithFilters />
      </Suspense>

      <footer className="mt-auto pt-14 text-xs text-ink/40">
        <p>
          Next.js · TypeScript · Tailwind — im Aufbau, ein Commit pro Tag.{' '}
          <a
            className="underline decoration-ink/20 underline-offset-4 hover:text-ink/70"
            href="https://github.com/madhire34"
            rel="noreferrer noopener"
            target="_blank"
          >
            Quellcode
          </a>
        </p>
      </footer>
    </main>
  );
}
