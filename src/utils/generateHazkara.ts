import type {
  ConfigStep, HazkaraDocument, MemorialInput, PrayerDef, Section, TehillimData, TraditionConfig,
} from '../types';
import { hebrewNumeral, parseName } from './hebrew';
import { NESHAMA_LETTERS, selectGroups } from './psalm119';
import { resolveKetivQere } from './qere';

export class InputError extends Error {
  constructor(public errors: { field: 'name' | 'familyName' | 'parentName'; message: string }[]) {
    super(errors.map((e) => e.message).join(' '));
  }
}

type FieldError = { field: 'name' | 'familyName' | 'parentName'; message: string };

/** Validates the form. Returns per-field Hebrew error messages (empty when valid). */
export function validateInput(input: MemorialInput): FieldError[] {
  const errors: FieldError[] = [];
  const name = parseName(input.name, 'שם פרטי');
  if (!name.ok) errors.push({ field: 'name', message: name.error });
  const optional = [
    { field: 'familyName', label: 'שם משפחה', value: input.familyName, include: input.includeFamilyInLetters },
    { field: 'parentName', label: 'שם ההורה', value: input.parentName, include: input.includeParentInLetters },
  ] as const;
  for (const o of optional) {
    if (o.value.trim()) {
      const r = parseName(o.value, o.label);
      if (!r.ok) errors.push({ field: o.field, message: r.error });
    } else if (o.include) {
      errors.push({ field: o.field, message: `כדי לכלול את ${o.label} באותיות יש להזין אותו.` });
    }
  }
  return errors;
}

/**
 * Letters used for Psalm 119, in order: given name(s), then family name and
 * parent's name when explicitly included. Words such as בן/בת inside any
 * field are ordinary letters; the generated connector is never included.
 * Returns null while input is invalid.
 */
export function nameLetters(input: MemorialInput): string[] | null {
  if (validateInput(input).length) return null;
  const letters: string[] = [];
  const add = (raw: string) => {
    const r = parseName(raw, '');
    if (r.ok) letters.push(...r.letters);
  };
  add(input.name);
  if (input.includeFamilyInLetters) add(input.familyName);
  if (input.includeParentInLetters) add(input.parentName);
  return letters;
}

function psalmSection(data: TehillimData, chapter: number): Section {
  const c = data.chapters.find((x) => x.chapter === chapter);
  if (!c || c.verses.length === 0) throw new Error(`Tehillim chapter ${chapter} missing`);
  return {
    id: `psalm-${chapter}`,
    kind: 'psalm',
    heading: `תהילים ${hebrewNumeral(chapter)}`,
    verses: c.verses.map((text, i) => ({ n: i + 1, text: resolveKetivQere(text) })),
  };
}

export function generateHazkara(
  input: MemorialInput,
  data: TehillimData,
  config: TraditionConfig,
  prayers: PrayerDef[],
): HazkaraDocument {
  const errors = validateInput(input);
  if (errors.length) throw new InputError(errors);

  const name = parseName(input.name, 'שם פרטי');
  const family = input.familyName.trim() ? parseName(input.familyName, 'שם משפחה') : null;
  const parent = input.parentName.trim() ? parseName(input.parentName, 'שם ההורה') : null;
  if (!name.ok) throw new Error('unreachable');

  const connector = input.gender === 'male' ? 'בן' : 'בת';
  const full = [name.display, family?.ok ? family.display : ''].filter(Boolean).join(' ');
  const displayName = parent && parent.ok ? `${full} ${connector} ${parent.display}` : full;
  // Prayers name the deceased as given name(s) + בן/בת + parent; the family name is not added.
  const prayerName = parent && parent.ok ? `${name.display} ${connector} ${parent.display}` : name.display;
  const letters = nameLetters(input) ?? [];

  const psalm119 = data.chapters.find((c) => c.chapter === 119)?.verses ?? [];
  const sections: Section[] = [];
  const skipped: HazkaraDocument['skipped'] = [];

  const letterSections = (ls: string[], prefix: string, instruction: string) => {
    selectGroups(ls, psalm119).forEach((g, i) => {
      sections.push({
        id: `${prefix}-${i}`, kind: 'letter', letter: g.letter,
        heading: `תהילים קי״ט — אות ${g.letter}`,
        verses: g.verses.map((v) => ({ n: v.n, text: resolveKetivQere(v.text) })),
        ...(i === 0 ? { instruction } : {}),
      });
    });
  };

  const runStep = (step: ConfigStep) => {
    switch (step.type) {
      case 'psalm':
        sections.push(psalmSection(data, step.chapter));
        break;
      case 'psalm119-name':
        letterSections(letters, 'name', `קריאת קטעי תהילים קי״ט לפי אותיות השם: ${letters.join(' ')}`);
        break;
      case 'psalm119-neshama':
        letterSections(NESHAMA_LETTERS, 'neshama', 'קריאת קטעי תהילים קי״ט לפי אותיות המילה נשמה: נ ש מ ה');
        break;
      case 'prayer': {
        const key = step.by === 'gender' ? input.gender : input.tradition;
        const label = `${step.id} (${key})`;
        const p = prayers.filter((x) => x.status !== 'candidate').find((x) => x.id.startsWith(`${step.id}-`) && (step.by === 'gender' ? x.gender : x.tradition) === key);
        if (!p) { skipped.push({ step: label, reason: 'prayer not defined' }); break; }
        if (p.status !== 'verified' || !p.paragraphs?.length) { skipped.push({ step: label, reason: 'text not verified' }); break; }
        sections.push({
          id: `prayer-${p.id}`, kind: 'prayer', heading: p.title,
          paragraphs: p.paragraphs.map((t) => t.replaceAll('{{name}}', prayerName)),
          instruction: p.condition, ...(p.notes ? { notes: p.notes } : {}),
        });
        break;
      }
    }
  };
  config.steps.forEach(runStep);

  return {
    title: 'סדר אזכרה אישי',
    displayName,
    traditionLabel: config.label,
    verified: config.verified,
    notice: config.verified ? '' : config.note,
    sections,
    skipped,
  };
}
