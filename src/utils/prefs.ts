// Only non-personal preferences are stored. Names are never persisted.
const FONT_KEY = 'sa.fontSize';
const TRADITION_KEY = 'sa.tradition';

export const FONT_MIN = 16;
export const FONT_MAX = 40;
export const FONT_DEFAULT = 22;

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* storage unavailable: ignore */ }
}

export function loadFontSize(): number {
  const n = Number(read(FONT_KEY));
  return Number.isFinite(n) && n >= FONT_MIN && n <= FONT_MAX ? n : FONT_DEFAULT;
}
export const saveFontSize = (n: number) => write(FONT_KEY, String(n));

export function loadTradition(): 'ashkenaz' | 'sephardi' {
  return read(TRADITION_KEY) === 'sephardi' ? 'sephardi' : 'ashkenaz';
}
export const saveTradition = (t: string) => write(TRADITION_KEY, t);
