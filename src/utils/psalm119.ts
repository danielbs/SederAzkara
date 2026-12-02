import { ALPHABET } from './hebrew';
import type { Verse } from '../types';

export const VERSES_PER_LETTER = 8;
export const NESHAMA_LETTERS = ['נ', 'ש', 'מ', 'ה'];

export interface LetterGroup {
  letter: string;
  verses: Verse[];
}

/** Verse numbers (1-based, inclusive) of the group for a normalized letter. */
export function groupRange(letter: string): { from: number; to: number } {
  const i = ALPHABET.indexOf(letter);
  if (i < 0) throw new RangeError(`not a base Hebrew letter: ${letter}`);
  return { from: i * VERSES_PER_LETTER + 1, to: (i + 1) * VERSES_PER_LETTER };
}

/**
 * One group per letter, in input order, repeats preserved.
 * Throws when the dataset cannot supply exactly eight verses.
 */
export function selectGroups(letters: string[], psalm119: string[]): LetterGroup[] {
  return letters.map((letter) => {
    const { from, to } = groupRange(letter);
    const verses: Verse[] = [];
    for (let n = from; n <= to; n++) {
      const text = psalm119[n - 1];
      if (text === undefined) throw new Error(`Psalm 119 verse ${n} missing`);
      verses.push({ n, text });
    }
    return { letter, verses };
  });
}
