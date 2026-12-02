export const ALPHABET = 'אבגדהוזחטיכלמנסעפצקרשת';

const FINALS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };

/** Hebrew points and cantillation: U+0591–U+05BD, U+05BF, U+05C1–U+05C2, U+05C4–U+05C5, U+05C7. */
const MARKS = /[֑-ׇֽֿׁׂׅׄ]/g;
const LETTER = /[א-ת]/;
/** Word separators accepted inside names: whitespace, ASCII hyphen, maqaf. */
const SEPARATORS = /[\s\-־]+/;

export function stripMarks(s: string): string {
  return s.replace(MARKS, '');
}

export function normalizeLetter(ch: string): string {
  return FINALS[ch] ?? ch;
}

export type NameResult =
  | { ok: true; words: string[]; display: string; letters: string[] }
  | { ok: false; error: string };

/**
 * Parses a Hebrew name. Never drops characters silently: anything that is not
 * a Hebrew letter, a Hebrew mark or a separator yields an error.
 */
export function parseName(raw: string, fieldLabel: string): NameResult {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: `יש להזין ${fieldLabel}.` };
  for (const ch of trimmed) {
    const isMark = stripMarks(ch) === '';
    const isLetter = LETTER.test(ch);
    const isSep = SEPARATORS.test(ch);
    if (!isMark && !isLetter && !isSep) {
      return { ok: false, error: `${fieldLabel}: התו "${ch}" אינו אות עברית. יש להזין אותיות עברית בלבד.` };
    }
  }
  const words = trimmed.split(SEPARATORS).filter(Boolean);
  const letters: string[] = [];
  for (const w of words) {
    const bare = stripMarks(w);
    if (!bare) return { ok: false, error: `${fieldLabel}: נמצאו סימני ניקוד ללא אות.` };
    if (!LETTER.test(bare[0] ?? '')) return { ok: false, error: `${fieldLabel}: מילה ללא אותיות.` };
    for (const ch of bare) letters.push(normalizeLetter(ch));
  }
  return { ok: true, words, display: words.join(' '), letters };
}

const ONES = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
const TENS = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
const HUNDREDS = ['', 'ק', 'ר', 'ש', 'ת'];

/** Hebrew numeral with gershayim, e.g. 15 → ט״ו, 119 → קי״ט, 150 → ק״נ. */
export function hebrewNumeral(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 999) throw new RangeError(`unsupported numeral ${n}`);
  let rest = n;
  let out = '';
  while (rest >= 400) { out += 'ת'; rest -= 400; }
  if (rest >= 100) { out += HUNDREDS[Math.floor(rest / 100)] ?? ""; rest %= 100; }
  if (rest === 15) out += 'טו';
  else if (rest === 16) out += 'טז';
  else out += (TENS[Math.floor(rest / 10)] ?? "") + (ONES[rest % 10] ?? "");
  return out.length === 1 ? `${out}׳` : `${out.slice(0, -1)}״${out.slice(-1)}`;
}
