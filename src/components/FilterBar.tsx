'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { levels } from '@/lib/words';

const ALL_TAGS = [
  'Alltag',
  'Arbeit',
  'Bewerbung',
  'Essen',
  'Geld',
  'Gesundheit',
  'IT',
  'Menschen',
  'Reisen',
  'Sprache',
  'Stadt',
  'Studium',
  'Wohnung',
];

export default function FilterBar() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const selectedLevel = searchParams.get('level') || '';
  const selectedTags = searchParams.get('tags')?.split(',').filter(Boolean) || [];

  const updateParams = useCallback(
    (key: string, value: string | string[]) => {
      const params = new URLSearchParams(searchParams.toString());

      if (Array.isArray(value)) {
        if (value.length === 0) {
          params.delete(key);
        } else {
          params.set(key, value.join(','));
        }
      } else {
        if (value === '') {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }

      router.push(`/?${params.toString()}`);
    },
    [router, searchParams]
  );

  const toggleTag = useCallback(
    (tag: string) => {
      const newTags = selectedTags.includes(tag)
        ? selectedTags.filter((t) => t !== tag)
        : [...selectedTags, tag];
      updateParams('tags', newTags);
    },
    [selectedTags, updateParams]
  );

  const clearFilters = useCallback(() => {
    router.push('/');
  }, [router]);

  const hasFilters = selectedLevel || selectedTags.length > 0;

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-ink/70">Level:</span>
        <button
          type="button"
          onClick={() => updateParams('level', '')}
          className={`rounded-lg px-3 py-1 text-sm transition ${
            selectedLevel === ''
              ? 'bg-accent text-paper'
              : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
          }`}
        >
          Alle
        </button>
        {levels.map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => updateParams('level', level)}
            className={`rounded-lg px-3 py-1 text-sm transition ${
              selectedLevel === level
                ? 'bg-accent text-paper'
                : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-ink/70">Tags:</span>
        {ALL_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => toggleTag(tag)}
            className={`rounded-lg px-3 py-1 text-sm transition ${
              selectedTags.includes(tag)
                ? 'bg-accent text-paper'
                : 'bg-ink/5 text-ink/70 hover:bg-ink/10'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="text-sm text-ink/50 underline decoration-ink/20 underline-offset-4 hover:text-ink/70"
        >
          Filter zurücksetzen
        </button>
      )}
    </div>
  );
}
