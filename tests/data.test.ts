import { describe, expect, it } from 'vitest';
import data from '../src/data/tehillim.json';
import { ALPHABET, stripMarks } from '../src/utils/hebrew';
import { groupRange, selectGroups } from '../src/utils/psalm119';

const psalm119 = data.chapters.find((c) => c.chapter === 119)!.verses;

describe('Tehillim dataset', () => {
  it('has 150 chapters numbered 1..150 without gaps', () => {
    expect(data.chapters.map((c) => c.chapter)).toEqual(Array.from({ length: 150 }, (_, i) => i + 1));
  });
  it('has 2527 verses in total and no empty verse', () => {
    // Verse count of the standard Masoretic division of Psalms (excluding superscriptions counted separately).
    const all = data.chapters.flatMap((c) => c.verses);
    expect(all.every((v) => v.trim().length > 0)).toBe(true);
    expect(all.length).toBe(2527);
  });
  it('records source, license and retrieval date', () => {
    expect(data.source).toMatchObject({ license: 'Public Domain', versionTitle: 'Tanach with Nikkud' });
    expect(data.source.retrieved).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it('contains no HTML remnants', () => {
    expect(JSON.stringify(data)).not.toMatch(/<[^>]+>|&\w+;/);
  });
});

describe('Psalm 119 dataset', () => {
  it('has exactly 176 verses', () => expect(psalm119).toHaveLength(176));
  it('every eight-verse group starts with its letter (marks removed)', () => {
    for (let i = 0; i < 22; i++) {
      const first = stripMarks(psalm119[i * 8]!).trim()[0];
      expect(first, `group ${i} (${ALPHABET[i]})`).toBe(ALPHABET[i]);
    }
  });
});

describe('Psalm 119 groups', () => {
  it('has correct verse ranges for all 22 letters', () => {
    [...ALPHABET].forEach((l, i) => {
      expect(groupRange(l)).toEqual({ from: i * 8 + 1, to: i * 8 + 8 });
    });
    expect(groupRange('א')).toEqual({ from: 1, to: 8 });
    expect(groupRange('ת')).toEqual({ from: 169, to: 176 });
  });
  it('returns exactly eight verses per letter, unmodified, numbered', () => {
    for (const l of ALPHABET) {
      const [g] = selectGroups([l], psalm119);
      expect(g!.verses).toHaveLength(8);
      const { from } = groupRange(l);
      g!.verses.forEach((v, k) => {
        expect(v.n).toBe(from + k);
        expect(v.text).toBe(psalm119[from + k - 1]);
      });
    }
  });
  it('keeps order and repeated letters', () => {
    expect(selectGroups(['ש', 'ש', 'א'], psalm119).map((g) => g.letter)).toEqual(['ש', 'ש', 'א']);
  });
  it('throws when data is incomplete', () => {
    expect(() => selectGroups(['ת'], psalm119.slice(0, 100))).toThrow();
  });
  it('rejects non-base letters', () => {
    expect(() => groupRange('ם')).toThrow();
  });
});
