import { describe, expect, it } from 'vitest';
import { ALPHABET, hebrewNumeral, normalizeLetter, parseName, stripMarks } from '../src/utils/hebrew';

describe('alphabet and letters', () => {
  it('has 22 letters in standard order', () => {
    expect(ALPHABET).toHaveLength(22);
    expect(ALPHABET).toBe('אבגדהוזחטיכלמנסעפצקרשת');
  });
  it('maps all 22 base letters to themselves', () => {
    for (const ch of ALPHABET) expect(normalizeLetter(ch)).toBe(ch);
  });
  it('normalizes the five final letters', () => {
    expect(['ך', 'ם', 'ן', 'ף', 'ץ'].map(normalizeLetter)).toEqual(['כ', 'מ', 'נ', 'פ', 'צ']);
  });
});

describe('parseName', () => {
  const letters = (s: string) => {
    const r = parseName(s, 'שם');
    if (!r.ok) throw new Error(r.error);
    return r.letters.join('');
  };
  it('splits letters in order, keeping repeats', () => {
    expect(letters('משה')).toBe('משה');
    expect(letters('חנה')).toBe('חנה');
    expect(letters('ששון')).toBe('ששונ');
    expect(letters('אבא')).toBe('אבא');
  });
  it('handles final letters', () => {
    expect(letters('אברהם')).toBe('אברהמ');
    expect(letters('דוד אפרים')).toBe('דודאפרימ');
    expect(letters('יוסף')).toBe('יוספ');
    expect(letters('יצחק')).toBe('יצחק');
    expect(letters('ברוך')).toBe('ברוכ');
    expect(letters('שמעון')).toBe('שמעונ');
    expect(letters('אליץ')).toBe('אליצ');
  });
  it('supports multiple names', () => {
    const r = parseName('  משה   חיים ', 'שם');
    expect(r).toMatchObject({ ok: true, words: ['משה', 'חיים'], display: 'משה חיים' });
    expect(letters('משה חיים')).toBe('משהחיימ');
  });
  it('strips niqqud for lookup only, preserving display', () => {
    const r = parseName('מֹשֶׁה', 'שם');
    expect(r).toMatchObject({ ok: true, display: 'מֹשֶׁה' });
    if (r.ok) expect(r.letters.join('')).toBe('משה');
    expect(stripMarks('מֹשֶׁה')).toBe('משה');
  });
  it('treats hyphen and maqaf as separators', () => {
    expect(letters('אבי-חי')).toBe('אביחי');
    expect(letters('אבי־חי')).toBe('אביחי');
  });
  it('rejects empty input in Hebrew', () => {
    const r = parseName('   ', 'שם הנפטר/ת');
    expect(r).toEqual({ ok: false, error: 'יש להזין שם הנפטר/ת.' });
  });
  it('rejects invalid characters instead of dropping them', () => {
    for (const bad of ['Moshe', 'משה1', "מש'ה", 'משה!']) {
      const r = parseName(bad, 'שם');
      expect(r.ok).toBe(false);
    }
    const r = parseName('משה1', 'שם');
    if (!r.ok) expect(r.error).toContain('"1"');
  });
  it('rejects marks without a letter', () => {
    expect(parseName('ַ', 'שם').ok).toBe(false);
  });
});

describe('hebrewNumeral', () => {
  it('formats numbers', () => {
    expect(hebrewNumeral(1)).toBe('א׳');
    expect(hebrewNumeral(15)).toBe('ט״ו');
    expect(hebrewNumeral(16)).toBe('ט״ז');
    expect(hebrewNumeral(33)).toBe('ל״ג');
    expect(hebrewNumeral(72)).toBe('ע״ב');
    expect(hebrewNumeral(91)).toBe('צ״א');
    expect(hebrewNumeral(104)).toBe('ק״ד');
    expect(hebrewNumeral(119)).toBe('קי״ט');
    expect(hebrewNumeral(130)).toBe('ק״ל');
    expect(hebrewNumeral(150)).toBe('ק״נ');
    expect(hebrewNumeral(176)).toBe('קע״ו');
  });
});
