/**
 * The source text (tanach.us via Sefaria) prints ketiv/qere inline as
 * `ketiv [qere]`, where the ketiv is an unvocalized word. Liturgical reading
 * follows the qere, so the display layer keeps only the vocalized qere word.
 * The stored JSON is never changed. Only the simple one-word pattern is
 * handled; anything else throws so that it is reviewed by a person instead of
 * being guessed.
 */
const SIMPLE_KQ = /(?<=^|\s)([א-ת]+)\s\[([^\]\s]+)\]/gu;
const POINTS = /[ְ-ּׁׂ]/;

export function resolveKetivQere(text: string): string {
  if (!text.includes('[')) return text;
  const out = text.replace(SIMPLE_KQ, (whole, ketiv: string, qere: string) =>
    POINTS.test(ketiv) || !POINTS.test(qere) ? whole : qere);
  if (/[[\]]/.test(out)) throw new Error(`Unhandled ketiv/qere notation: ${text}`);
  return out;
}
