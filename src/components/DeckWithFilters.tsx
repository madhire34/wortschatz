'use client';

import { useSearchParams } from 'next/navigation';
import Deck from '@/components/Deck';
import { words } from '@/lib/words';

export default function DeckWithFilters() {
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
