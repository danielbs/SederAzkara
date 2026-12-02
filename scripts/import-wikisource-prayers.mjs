// Imports from Hebrew Wikisource (CC BY-SA 4.0) at fixed permanent revisions:
//   El Maleh Rachamim, male/female  <- "תפילות ומזמורים לבית קברות", rev. 3089053 (written for cemetery readings)
//   Hashkava (short), male/female   <- "השכבה", rev. 3020102 (stored as `candidate`: NOT shown in the reading)
// Hebrew wording is copied verbatim. Fixed conversion rules (the only changes):
//   - name placeholder markup (grey "שם" / "שם האב|האם" including the בן/בת between them) -> {{name}}
//   - HTML -> plain text (line breaks kept as \n inside one paragraph); entities decoded
//   - an instruction paragraph directly above a prayer is moved to `notes`
import { writeFile } from 'node:fs/promises';

const API = 'https://he.wikisource.org/w/api.php';
const headers = { 'User-Agent': 'SederAzkara-import/0.1 (open-source memorial prayer app)' };
const retrieved = new Date().toISOString().slice(0, 10);

const rights = await (await fetch(`${API}?action=query&meta=siteinfo&siprop=rightsinfo&format=json`, { headers })).json();
if (!/Attribution-Share Alike 4\.0/.test(rights.query.rightsinfo.text)) throw new Error('unexpected site license');

async function revision(oldid, title) {
  const d = (await (await fetch(`${API}?action=parse&oldid=${oldid}&prop=text&format=json`, { headers })).json()).parse;
  if (d.title !== title || d.revid !== oldid) throw new Error(`unexpected revision ${d.title} ${d.revid}`);
  return d.text['*'];
}
const urls = (title, oldid) => ({
  permanentUrl: `https://he.wikisource.org/w/index.php?title=${encodeURIComponent(title.replaceAll(' ', '_'))}&oldid=${oldid}`,
  historyUrl: `https://he.wikisource.org/w/index.php?title=${encodeURIComponent(title.replaceAll(' ', '_'))}&action=history`,
});
const decode = (s) => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const text = (html) => decode(html.replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, ''))
  .replace(/[ \t ]+/g, ' ').replace(/ *\n */g, '\n').trim();
const NAME_ABOVE = /<b>\s*<span[^>]*><sub>שם<\/sub><\/span>\s*(?:בֶּן|בַּת)(?:&#32;|\s)*<span[^>]*><sub>שם האב<\/sub><\/span>\s*<\/b>/g;
const NAME_SHORT = /<span[^>]*><sub>שם<\/sub><\/span>\s*(?:בֶּן|בַּת)(?:&#32;|\s)*<span[^>]*><sub>שם האם<\/sub><\/span>/g;
const section = (html, id) => {
  const m = new RegExp(`<h[12] id="${id}">[\\s\\S]*?</div>`).exec(html);
  if (!m) throw new Error(`section ${id} not found`);
  const rest = html.slice(m.index + m[0].length);
  const next = rest.search(/<div class="mw-heading/);
  return next < 0 ? rest : rest.slice(0, next);
};

// ---- El Maleh (cemetery page)
{
  const T = 'תפילות ומזמורים לבית קברות', ID = 3089053;
  const html = await revision(ID, T);
  const src = {
    site: 'Hebrew Wikisource', page: T, ...urls(T, ID), revision: ID, revisionTimestamp: '2026-10-15T21:32:34Z',
    license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    attribution: `Hebrew Wikisource contributors, "${T}", revision ${ID}`,
    changes: 'HTML converted to plain text; the grey placeholder "שם בן/בת שם האב" replaced by the token {{name}} (the name is filled in by the app). Wording unchanged.',
    retrieved,
  };
  for (const [id, gender] of [['לנפטר', 'male'], ['לנפטרת', 'female']]) {
    let sec = section(html, id);
    if (!NAME_ABOVE.test(sec)) throw new Error(`placeholder not found in ${id}`);
    sec = sec.replace(NAME_ABOVE, '{{name}}');
    const note = /<p>([^<]*)\n?<\/p>/.exec(sec);
    const dl = /<dl>([\s\S]*?)<\/dl>/.exec(sec)[1];
    const lines = [...dl.matchAll(/<dd>([\s\S]*?)<\/dd>/g)].map((m) => text(m[1]));
    if (lines.length !== 10 || lines.filter((l) => l.includes('{{name}}')).length !== 1) throw new Error('unexpected El Maleh layout');
    const sourceNote = note ? text(note[1]).replace(/:$/, '') : null;
    await writeFile(`src/data/prayers/el-maleh-${gender}.json`, JSON.stringify({
      id: `el-maleh-${gender}`, title: 'אל מלא רחמים', status: 'verified', gender,
      condition: 'אפשר לאומרו גם ללא מניין. ללא מניין אין אומרים "וְנֹאמַר אָמֵן".',
      notes: ['נוסח לקריאה בבית העלמין (לפי מקור הנוסח).'],
      ...(sourceNote ? { sourceNote } : {}),
      source: src, paragraphs: [lines.join('\n')],
    }, null, 2) + '\n', 'utf8');
  }
}

// ---- Hashkava short forms (standalone page) -> candidates
{
  const T = 'השכבה', ID = 3020102;
  const html = await revision(ID, T);
  const src = {
    site: 'Hebrew Wikisource', page: T, ...urls(T, ID), revision: ID, revisionTimestamp: '2026-06-15T15:14:05Z',
    license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    attribution: `Hebrew Wikisource contributors, "${T}", revision ${ID}`,
    changes: 'HTML converted to plain text; the grey placeholder "שם בן/בת שם האם" replaced by the token {{name}}. Wording unchanged, including apparent irregularities (see RELIGIOUS_REVIEW.md).',
    retrieved,
  };
  for (const [id, gender] of [['השכבה_לאיש', 'male'], ['השכבה_לאישה', 'female']]) {
    let sec = section(html, id);
    if (!NAME_SHORT.test(sec)) throw new Error(`placeholder not found in ${id}`);
    sec = sec.replace(NAME_SHORT, '{{name}}');
    const paragraphs = [...sec.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1])).filter(Boolean);
    if (paragraphs.join('').split('{{name}}').length !== 2) throw new Error('name token count');
    await writeFile(`src/data/prayers/hashkava-${gender}-wikisource.json`, JSON.stringify({
      id: `hashkava-${gender}-wikisource`, title: 'השכבה', status: 'candidate', gender,
      reason: 'Imported for comparison with the Sefaria (CC0) Hashkava; not shown in the reading until a human chooses a version.',
      source: src, paragraphs,
    }, null, 2) + '\n', 'utf8');
  }
}
console.log('ok');
