import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildReviewDoc } from './helpers/reviewDoc';

// RELIGIOUS_REVIEW.md is generated from the data files. Regenerate with:
//   UPDATE_REVIEW=1 npx vitest run tests/review-doc.test.ts
describe('RELIGIOUS_REVIEW.md', () => {
  const doc = buildReviewDoc();
  it('is up to date with the data', () => {
    if (process.env.UPDATE_REVIEW) writeFileSync('RELIGIOUS_REVIEW.md', doc, 'utf8');
    expect(existsSync('RELIGIOUS_REVIEW.md')).toBe(true);
    expect(readFileSync('RELIGIOUS_REVIEW.md', 'utf8')).toBe(doc);
  });
  it('lists all six prayers, both sequences and the six ketiv/qere verses', () => {
    for (const id of ['kaddish-ashkenaz', 'kaddish-edot-hamizrach', 'el-maleh-male', 'el-maleh-female', 'hashkava-male', 'hashkava-female']) {
      expect(doc).toContain(id);
    }
    expect(doc).toContain('### אשכנז');
    expect(doc).toContain('### עדות המזרח');
    for (const v of ['17:11', '17:14', '72:17', '119:79', '119:147', '119:161']) expect(doc).toContain(`(${v})`);
    expect(doc.match(/\| \S+ \d+ \(\d+:\d+\) \|/g)).toHaveLength(6);
  });
});
