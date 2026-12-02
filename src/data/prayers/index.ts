import type { PrayerDef } from '../../types';
import kaddishAshkenaz from './kaddish-ashkenaz.json';
import kaddishEdot from './kaddish-edot-hamizrach.json';
import elMalehMale from './el-maleh-male.json';
import elMalehFemale from './el-maleh-female.json';
import hashkavaMale from './hashkava-male.json';
import hashkavaFemale from './hashkava-female.json';

/** All prayer files. Each is a separate template; none is derived from another. */
export const PRAYERS = [
  kaddishAshkenaz, kaddishEdot, elMalehMale, elMalehFemale, hashkavaMale, hashkavaFemale,
] as unknown as PrayerDef[];
// NOTE: hashkava-{male,female}-wikisource.json (status "candidate") are review-only and are not bundled.
