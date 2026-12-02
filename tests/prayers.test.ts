import { describe, expect, it } from 'vitest';
import { PRAYERS } from '../src/data/prayers';
import hashkavaMaleWs from '../src/data/prayers/hashkava-male-wikisource.json';
import hashkavaFemaleWs from '../src/data/prayers/hashkava-female-wikisource.json';
import { stripMarks } from '../src/utils/hebrew';
import { PRAYER_ATTRIBUTIONS } from '../src/data/attribution';

const get = (id: string) => PRAYERS.find((p) => p.id === id)!;
const text = (id: string) => stripMarks(get(id).paragraphs!.join('\n'));

describe('prayer data', () => {
  it('bundles exactly the six reading prayers; Wikisource Hashkava files are review-only candidates', () => {
    expect(PRAYERS.map((p) => p.id).sort()).toEqual([
      'el-maleh-female', 'el-maleh-male', 'hashkava-female', 'hashkava-male', 'kaddish-ashkenaz', 'kaddish-edot-hamizrach',
    ]);
    for (const c of [hashkavaMaleWs, hashkavaFemaleWs]) {
      expect(c.status).toBe('candidate');
      expect(c.source).toMatchObject({ revision: 3020102, license: 'CC BY-SA 4.0' });
      expect(c.paragraphs.join('\n').match(/\{\{name\}\}/g)).toHaveLength(1);
    }
  });
  it('El Maleh comes from the cemetery edition (Wikisource rev. 3089053, CC BY-SA 4.0)', () => {
    for (const id of ['el-maleh-male', 'el-maleh-female']) {
      expect(get(id).source, id).toMatchObject({ revision: 3089053, license: 'CC BY-SA 4.0', page: 'תפילות ומזמורים לבית קברות' });
      expect(text(id), id).toContain('שנדבו צדקה');
      expect(text(id), id).not.toContain('שבלי נדר');
      expect(get(id).condition, id).toContain('ללא מניין');
    }
  });
  it('every shown prayer has an attribution entry with the same license and revision', () => {
    const shown = PRAYERS.filter((p) => p.status === 'verified');
    expect(PRAYER_ATTRIBUTIONS.map((a) => a.id).sort()).toEqual(shown.map((p) => p.id).sort());
    for (const a of PRAYER_ATTRIBUTIONS) {
      const src = get(a.id).source as { license: string; revision?: number };
      expect(a.license.startsWith(src.license.split(' ')[0]!) || (src.license === 'Public Domain' && a.license.includes('Public Domain')), a.id).toBe(true);
      if (src.revision) expect(a.links.some((l) => l.url.includes(`oldid=${src.revision}`)), a.id).toBe(true);
    }
  });
  it('every verified prayer has text, source and license', () => {
    for (const p of PRAYERS.filter((x) => x.status === 'verified')) {
      expect(p.paragraphs?.length, p.id).toBeGreaterThan(0);
      expect(p.source, p.id).toMatchObject({ license: expect.any(String), retrieved: expect.any(String) });
    }
  });
  it('contains no HTML or placeholder remnants', () => {
    for (const p of PRAYERS.filter((x) => x.paragraphs)) {
      const all = [...p.paragraphs!, ...(p.optionalExtended?.paragraphs ?? [])].join('\n');
      expect(all, p.id).not.toMatch(/<[^>]+>|פב"פ|שם הנפטר|שם אביו|\(פלונית\)/);
    }
  });
  it('name token appears exactly once in El Maleh and in each hashkava', () => {
    for (const id of ['el-maleh-male', 'el-maleh-female', 'hashkava-male', 'hashkava-female']) {
      expect(text(id).match(/\{\{name\}\}/g), id).toHaveLength(1);
    }
    expect(text('kaddish-ashkenaz')).not.toContain('{{name}}');
  });
  it('male and female templates are independent texts', () => {
    expect(text('el-maleh-male')).toContain('שהלך לעולמו');
    expect(text('el-maleh-female')).toContain('שהלכה לעולמה');
    expect(text('el-maleh-female')).not.toContain('שהלך ');
    expect(text('hashkava-male')).toContain('תניחנו');
    expect(text('hashkava-female')).toContain('תניחנה');
  });
  it('Kaddish Yatom keeps its structure, responses and seasonal variants', () => {
    const k = get('kaddish-ashkenaz');
    expect(k.paragraphs).toHaveLength(7);
    expect(k.condition).toContain('מניין');
    const bare = text('kaddish-ashkenaz');
    expect(bare).toContain('יתגדל ויתקדש שמה רבא');
    expect(bare).toContain('קהל: אמן');
    expect(bare).toContain('בעשי”ת: לעלא לעלא מכל');
    expect(bare).toContain('בעשי”ת: השלום');
    // not Kaddish DeRabbanan / Titkabal
    expect(bare).not.toContain('תתקבל');
    expect(bare).not.toContain('על ישראל ועל רבנן');
  });
  it('Edot HaMizrach Kaddish Yatom is its own text with attribution, not Ashkenaz or DeRabbanan', () => {
    const k = get('kaddish-edot-hamizrach');
    expect(k.status).toBe('verified');
    expect(k.paragraphs).toHaveLength(8);
    expect(k.condition).toContain('מניין');
    expect(k.source).toMatchObject({ license: 'CC BY-SA 4.0', revision: 3000471 });
    expect(String(k.source?.permanentUrl)).toContain('oldid=3000471');
    const bare = text('kaddish-edot-hamizrach');
    expect(bare).toContain('ויצמח פורקנה ויקרב משיחה');
    expect(bare).toContain('חיים ושבע וישועה');
    expect(bare).toContain('(ועונים: אמן)');
    expect(bare).toContain('בעשרת ימי תשובה: השלום');
    expect(bare).not.toContain('על ישראל ועל רבנן');
    expect(bare).not.toContain('תתקבל');
    expect(bare).not.toBe(text('kaddish-ashkenaz'));
    expect(get('kaddish-ashkenaz').paragraphs!.join()).not.toContain('פורקנה');
  });
  it('El Maleh and Hashkava may be said without a minyan; only Kaddish requires one', () => {
    for (const id of ['el-maleh-male', 'el-maleh-female', 'hashkava-male', 'hashkava-female']) {
      expect(get(id).condition, id).toContain('ללא מניין');
    }
  });
  it('extended hashkava is kept but separate', () => {
    expect(get('hashkava-male').optionalExtended?.paragraphs.length).toBe(2);
    expect(get('hashkava-female').optionalExtended?.paragraphs.length).toBe(1);
  });
});
