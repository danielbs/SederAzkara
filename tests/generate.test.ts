import { describe, expect, it } from 'vitest';
import data from '../src/data/tehillim.json';
import ashkenaz from '../src/data/minhagim/ashkenaz.json';
import sephardi from '../src/data/minhagim/sephardi.json';
import prayers from '../src/data/prayers/index.json';
import type { MemorialInput, PrayerDef, TehillimData, TraditionConfig } from '../src/types';
import { resolveKetivQere } from '../src/utils/qere';
import { InputError, generateHazkara, nameLetters, validateInput } from '../src/utils/generateHazkara';

const D = data as TehillimData;
const A = ashkenaz as TraditionConfig;
const S = sephardi as TraditionConfig;
const P = prayers as PrayerDef[];

const base: MemorialInput = {
  name: 'משה', familyName: '', includeFamilyInLetters: false, gender: 'male', parentName: '', relation: 'father',
  includeParentInLetters: false, tradition: 'ashkenaz',
};
const letterOf = (doc: ReturnType<typeof generateHazkara>, prefix: string) =>
  doc.sections.filter((s) => s.kind === 'letter' && s.id.startsWith(prefix)).map((s) => (s as { letter: string }).letter);

describe('generateHazkara', () => {
  it('puts name letters, then נשמה letters, after the fixed psalms', () => {
    const doc = generateHazkara(base, D, A, P);
    expect(letterOf(doc, 'name')).toEqual(['מ', 'ש', 'ה']);
    expect(letterOf(doc, 'neshama')).toEqual(['נ', 'ש', 'מ', 'ה']);
    const ids = doc.sections.map((s) => s.id);
    expect(ids.indexOf('name-2')).toBeLessThan(ids.indexOf('neshama-0'));
    expect(ids.indexOf('psalm-130')).toBeLessThan(ids.indexOf('name-0'));
    expect(doc.sections.filter((s) => s.kind === 'letter').every((s) => s.kind === 'letter' && s.verses.length === 8)).toBe(true);
  });
  it('emits fixed psalms in configured order with Hebrew headings', () => {
    const doc = generateHazkara(base, D, A, P);
    expect(doc.sections.filter((s) => s.kind === 'psalm').map((s) => s.heading)).toEqual(
      ['ל״ג', 'ט״ז', 'י״ז', 'ע״ב', 'צ״א', 'ק״ד', 'ק״ל'].map((n) => `תהילים ${n}`));
  });
  it('preserves chapter verses unmodified', () => {
    const doc = generateHazkara(base, D, A, P);
    const p33 = doc.sections.find((s) => s.id === 'psalm-33');
    expect(p33?.kind === 'psalm' && p33.verses.map((v) => v.text)).toEqual(D.chapters[32]!.verses);
  });
  it('handles final letters, repeats and multiple names', () => {
    const doc = generateHazkara({ ...base, name: 'אברהם יוסף' }, D, A, P);
    expect(letterOf(doc, 'name').join('')).toBe('אברהמיוספ');
  });
  it('keeps niqqud in display but not in letter lookup', () => {
    const doc = generateHazkara({ ...base, name: 'מֹשֶׁה' }, D, A, P);
    expect(doc.displayName).toBe('מֹשֶׁה');
    expect(letterOf(doc, 'name')).toEqual(['מ', 'ש', 'ה']);
  });
  it('shows male/female connector and parent', () => {
    expect(generateHazkara({ ...base, parentName: 'יוסף' }, D, A, P).displayName).toBe('משה בן יוסף');
    expect(generateHazkara({ ...base, name: 'שרה', gender: 'female', parentName: 'לאה', relation: 'mother' }, D, A, P).displayName)
      .toBe('שרה בת לאה');
    expect(generateHazkara(base, D, A, P).displayName).toBe('משה');
  });
  it('includes parent letters only when selected, never בן/בת', () => {
    const off = generateHazkara({ ...base, parentName: 'דן' }, D, A, P);
    expect(letterOf(off, 'name')).toEqual(['מ', 'ש', 'ה']);
    const on = generateHazkara({ ...base, parentName: 'דן', includeParentInLetters: true }, D, A, P);
    expect(letterOf(on, 'name')).toEqual(['מ', 'ש', 'ה', 'ד', 'נ']);
  });
  it('rejects empty and invalid input with Hebrew errors', () => {
    expect(validateInput({ ...base, name: '' })[0]?.message).toBe('יש להזין שם פרטי.');
    expect(validateInput({ ...base, name: 'Moshe' })[0]?.message).toMatch(/אינו אות עברית/);
    expect(validateInput({ ...base, parentName: 'x' })[0]?.field).toBe('parentName');
    expect(validateInput({ ...base, includeParentInLetters: true })[0]?.field).toBe('parentName');
    expect(() => generateHazkara({ ...base, name: '' }, D, A, P)).toThrow(InputError);
  });
  it('supports different tradition configs and flags unverified ones', () => {
    const custom: TraditionConfig = { ...S, verified: true, steps: [{ type: 'psalm', chapter: 91 }] };
    const doc = generateHazkara(base, D, custom, P);
    expect(doc.sections.map((s) => s.id)).toEqual(['psalm-91']);
    expect(doc.notice).toBe('');
    const unverified = generateHazkara(base, D, S, P);
    expect(unverified.verified).toBe(false);
    expect(unverified.notice).toBe(S.note);
    expect(unverified.traditionLabel).toBe('עדות המזרח');
  });
  it('skips unverified prayers instead of inventing text', () => {
    const doc = generateHazkara(base, D, A, P);
    expect(doc.sections.some((s) => s.kind === 'prayer')).toBe(false);
    expect(doc.skipped.map((s) => s.step)).toEqual(['kaddish', 'el-male-rachamim', 'hashkava']);
  });
  it('includes verified prayers with variant and condition', () => {
    const prayer: PrayerDef = {
      id: 'kaddish', title: 'קדיש', status: 'verified', condition: 'נאמר רק בנוכחות מניין.',
      text: { male: ['TEST-M'], female: ['TEST-F'] },
    };
    const cfg: TraditionConfig = { ...A, steps: [{ type: 'prayer', id: 'kaddish' }] };
    const m = generateHazkara(base, D, cfg, [prayer]).sections[0];
    const f = generateHazkara({ ...base, gender: 'female' }, D, cfg, [prayer]).sections[0];
    expect(m).toMatchObject({ kind: 'prayer', paragraphs: ['TEST-M'], instruction: 'נאמר רק בנוכחות מניין.' });
    expect(f).toMatchObject({ paragraphs: ['TEST-F'] });
  });
  it('fails loudly on missing or incomplete text data', () => {
    const noPsalm = { ...D, chapters: D.chapters.filter((c) => c.chapter !== 91) };
    expect(() => generateHazkara(base, noPsalm, A, P)).toThrow(/91/);
    const short = { ...D, chapters: D.chapters.map((c) => (c.chapter === 119 ? { ...c, verses: c.verses.slice(0, 50) } : c)) };
    expect(() => generateHazkara(base, short, A, P)).toThrow();
    const missingPrayerDef = generateHazkara(base, D, { ...A, steps: [{ type: 'prayer', id: 'nope' }] }, []);
    expect(missingPrayerDef.skipped[0]?.reason).toBe('prayer not defined');
  });
});

describe('ketiv/qere display', () => {
  it('keeps raw data intact but shows only the qere in the reading', () => {
    expect(D.chapters[16]!.verses[10]).toContain('סבבוני [סְבָבוּנוּ]');
    const doc = generateHazkara(base, D, A, P);
    const p17 = doc.sections.find((s) => s.id === 'psalm-17');
    const v11 = p17?.kind === 'psalm' ? p17.verses[10]!.text : '';
    const raw = D.chapters[16]!.verses[10]!;
    expect(v11).toBe(raw.replace('סבבוני [סְבָבוּנוּ]', 'סְבָבוּנוּ'));
    expect(v11).not.toContain('סבבוני');
  });
  it('never leaves brackets in any generated section, for any letter', () => {
    const all = 'אבגדהוזחטיכלמנסעפצקרשת';
    const doc = generateHazkara({ ...base, name: all }, D, A, P);
    for (const sec of doc.sections) {
      if (sec.kind === 'prayer') continue;
      for (const v of sec.verses) expect(v.text).not.toMatch(/[[\]]/);
    }
  });
  it('throws on unhandled notation instead of guessing', () => {
    expect(() => resolveKetivQere('ודכה [יִדְכֶּה] חלכאים [חֵיל] [כָּאִים׃]')).toThrow();
  });
});

describe('names containing בן / בת (never removed or interpreted)', () => {
  const L = (o: Partial<MemorialInput>) => nameLetters({ ...base, ...o })?.join('');
  it('keeps בן/בת in every field as ordinary letters', () => {
    expect(L({ name: 'בן ציון' })).toBe('בנציונ');
    expect(L({ name: 'אל', familyName: 'בן שבתאי', includeFamilyInLetters: true })).toBe('אלבנשבתאי');
    expect(L({ name: 'דני', familyName: 'בן־גוריון', includeFamilyInLetters: true })).toBe('דניבנגוריונ');
    expect(L({ name: 'שרה', gender: 'female', familyName: 'בת אל', includeFamilyInLetters: true })).toBe('שרהבתאל');
    expect(L({ name: 'דני', parentName: 'בן ציון', includeParentInLetters: true })).toBe('דניבנציונ');
  });
  it('excludes the generated connector from letters but shows it', () => {
    const input = { ...base, name: 'דניאל', familyName: 'בן שבתאי', parentName: 'אבי כהן' };
    expect(L(input)).toBe('דניאל');
    expect(generateHazkara(input, D, A, P).displayName).toBe('דניאל בן שבתאי בן אבי כהן');
    const all = { ...input, includeFamilyInLetters: true, includeParentInLetters: true };
    expect(L(all)).toBe('דניאלבנשבתאיאביכהנ');
  });
  it('orders given, family, parent and keeps repeated letters', () => {
    expect(L({ name: 'ששון', familyName: 'שש', includeFamilyInLetters: true })).toBe('ששונשש');
  });
  it('requires a value when inclusion is chosen, and no preview when invalid', () => {
    expect(validateInput({ ...base, includeFamilyInLetters: true })[0]?.field).toBe('familyName');
    expect(nameLetters({ ...base, name: '' })).toBeNull();
  });
});
