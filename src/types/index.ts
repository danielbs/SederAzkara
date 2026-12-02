export type Gender = 'male' | 'female';
export type Relation = 'father' | 'mother';
export type TraditionId = 'ashkenaz' | 'sephardi';

export interface Verse {
  n: number;
  text: string;
}

export interface TehillimData {
  source: Record<string, string>;
  chapters: { chapter: number; verses: string[] }[];
}

export interface MemorialInput {
  name: string;
  familyName: string;
  includeFamilyInLetters: boolean;
  gender: Gender;
  parentName: string;
  relation: Relation;
  includeParentInLetters: boolean;
  tradition: TraditionId;
}

/** One step in a tradition's reading order. */
export type ConfigStep =
  | { type: 'psalm'; chapter: number }
  | { type: 'psalm119-name' }
  | { type: 'psalm119-neshama' }
  | { type: 'prayer'; id: string; by: 'tradition' | 'gender' };

export interface TraditionConfig {
  id: TraditionId;
  label: string;
  /** false until the reading order was checked against a reliable source. */
  verified: boolean;
  note: string;
  /** Which parent's name the form pre-selects; the user can override. */
  defaultParent: Relation;
  steps: ConfigStep[];
}

/** verified = shown in the reading; candidate = imported for comparison only; missing = no usable text. */
export type PrayerStatus = 'verified' | 'candidate' | 'missing';

/**
 * One prayer text file. `paragraphs` may contain the token {{name}}, which is
 * replaced by the deceased's name (given name + בן/בת + parent) at that exact spot.
 * Male and female prayers are separate files; one is never derived from the other.
 */
export interface PrayerDef {
  id: string;
  title: string;
  status: PrayerStatus;
  tradition?: TraditionId;
  gender?: Gender;
  /** Instruction shown above the prayer, e.g. the minyan requirement. */
  condition?: string;
  /** Reader notes shown above the prayer. */
  notes?: string[];
  /** Why the prayer is missing or only a candidate. */
  reason?: string;
  /** Provenance of a source text, verbatim from the importing script. */
  source?: Record<string, unknown>;
  sourceNote?: string;
  paragraphs?: string[];
  /** Longer variant kept in the data but not shown until a human decides when it applies. */
  optionalExtended?: { condition: string; paragraphs: string[] };
}

/** Config step: `by` picks the variant file (by tradition or by gender). */

export type Section =
  | { id: string; kind: 'psalm'; heading: string; verses: Verse[]; instruction?: string }
  | { id: string; kind: 'letter'; heading: string; letter: string; verses: Verse[]; instruction?: string }
  | { id: string; kind: 'prayer'; heading: string; paragraphs: string[]; instruction?: string; notes?: string[] };

export interface HazkaraDocument {
  title: string;
  displayName: string;
  traditionLabel: string;
  verified: boolean;
  notice: string;
  sections: Section[];
  /** Steps left out because data was missing or unverified. For developers/tests. */
  skipped: { step: string; reason: string }[];
}
