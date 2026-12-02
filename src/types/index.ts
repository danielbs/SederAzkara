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
  | { type: 'prayer'; id: string };

export interface TraditionConfig {
  id: TraditionId;
  label: string;
  /** false until the reading order was checked against a reliable source. */
  verified: boolean;
  note: string;
  steps: ConfigStep[];
}

export type PrayerStatus = 'verified' | 'missing';

export interface PrayerDef {
  id: string;
  title: string;
  status: PrayerStatus;
  /** Instruction shown above the prayer, e.g. the minyan requirement. */
  condition?: string;
  /** Text paragraphs; only present once verified. */
  text?: { male?: string[]; female?: string[]; common?: string[] };
}

export type Section =
  | { id: string; kind: 'psalm'; heading: string; verses: Verse[]; instruction?: string }
  | { id: string; kind: 'letter'; heading: string; letter: string; verses: Verse[]; instruction?: string }
  | { id: string; kind: 'prayer'; heading: string; paragraphs: string[]; instruction?: string };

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
