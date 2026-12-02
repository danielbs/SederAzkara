import { describe, expect, it } from 'vitest';
import { PRAYERS } from '../src/data/prayers';
import { stripMarks } from '../src/utils/hebrew';

const get = (id: string) => PRAYERS.find((p) => p.id === id)!;
const text = (id: string) => stripMarks(get(id).paragraphs!.join('\n'));

describe('prayer data', () => {
  it('has the six expected files', () => {
    expect(PRAYERS.map((p) => p.id).sort()).toEqual([
      'el-maleh-female', 'el-maleh-male', 'hashkava-female', 'hashkava-male', 'kaddish-ashkenaz', 'kaddish-edot-hamizrach',
    ]);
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
  it('Edot HaMizrach Kaddish is marked missing with a reason, not invented', () => {
    const k = get('kaddish-edot-hamizrach');
    expect(k.status).toBe('missing');
    expect(k.paragraphs).toBeUndefined();
    expect(k.reason).toBeTruthy();
  });
  it('extended hashkava is kept but separate', () => {
    expect(get('hashkava-male').optionalExtended?.paragraphs.length).toBe(2);
    expect(get('hashkava-female').optionalExtended?.paragraphs.length).toBe(1);
  });
});
