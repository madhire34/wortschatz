import raw from '../../data/words.json';

export interface Word {
  de: string;
  article: 'der' | 'die' | 'das';
  plural: string;
  en: string;
  example: string;
  level: string;
  tags: string[];
}

export const words: Word[] = raw as Word[];

/** "der Apfel" — the form a learner has to produce unprompted. */
export function withArticle(word: Word): string {
  return `${word.article} ${word.de}`;
}

export const levels = Array.from(new Set(words.map((w) => w.level))).sort();
