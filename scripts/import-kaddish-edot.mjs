// Imports the standalone "נוסח עדות המזרח" section of Hebrew Wikisource's "קדיש יתום"
// (permanent revision 3000471, CC BY-SA 4.0) into src/data/prayers/kaddish-edot-hamizrach.json.
// Fixed conversion rules (the only changes made to the page's text):
//   - empty <span class="yamim"> spacers dropped, <span class="nosahim"> unwrapped
//   - <br> and </p><p> become paragraph boundaries; other tags removed; whitespace collapsed
//   - the one instruction line "הקהל עונה אמן ומצטרף ..." is moved to `notes`
import { writeFile } from 'node:fs/promises';

const OLDID = 3000471;
const API = 'https://he.wikisource.org/w/api.php';
const headers = { 'User-Agent': 'SederAzkara-import/0.1 (open-source memorial prayer app)' };

const rights = await (await fetch(`${API}?action=query&meta=siteinfo&siprop=rightsinfo&format=json`, { headers })).json();
if (!/Attribution-Share Alike 4\.0/.test(rights.query.rightsinfo.text)) throw new Error('unexpected site license');

const res = await fetch(`${API}?action=parse&oldid=${OLDID}&prop=text|revid&format=json`, { headers });
const parse = (await res.json()).parse;
if (parse.title !== 'קדיש יתום' || parse.revid !== OLDID) throw new Error('unexpected revision');

const html = parse.text['*'];
const start = html.indexOf('<div class="NavHead" style="text-align:center">נוסח עדות המזרח</div>');
const end = html.indexOf('<div class="NavHead"', start + 10);
if (start < 0 || end < 0) throw new Error('Edot HaMizrach section not found');
let seg = html.slice(start, end);
seg = seg.slice(seg.indexOf('<p>'));
seg = seg
  .replace(/<span class="yamim">[\s\S]*?<\/span><\/span>/g, ' ')
  .replace(/<span class="nosahim">/g, '')
  .replace(/<\/p>\s*<p>/g, '\n')
  .replace(/<br\s*\/?>/g, '\n')
  .replace(/<\/?(small|span|div|p)[^>]*>/g, '')
  .replace(/&#160;/g, ' ');
const lines = seg.split('\n').map((l) => l.replace(/\s+/g, ' ').replace(/ :/g, ':').trim()).filter(Boolean);
const notes = lines.filter((l) => l.startsWith('הקהל עונה'));
const paragraphs = lines.filter((l) => !l.startsWith('הקהל עונה'));
if (process.env.DEBUG_LINES) console.log(paragraphs.map((p, i) => i + ": " + p).join("\n"));
if (paragraphs.length !== 8 || notes.length !== 1) throw new Error(`unexpected layout: ${paragraphs.length}/${notes.length}`);
if (/[<>]/.test(lines.join(''))) throw new Error('markup left over');

await writeFile('src/data/prayers/kaddish-edot-hamizrach.json', JSON.stringify({
  id: 'kaddish-edot-hamizrach', title: 'קדיש יתום', status: 'verified', tradition: 'sephardi',
  condition: 'נאמר רק בנוכחות מניין (עשרה מבוגרים).',
  notes: [
    ...notes,
    'התשובות "(ועונים: אמן)" והנוסח לעשרת ימי תשובה בסוגריים מופיעים במקור.',
    'קדיש יתום נקרא גם "קדיש יהא שלמא".',
  ],
  source: {
    site: 'Hebrew Wikisource', page: 'קדיש יתום', section: 'נוסח עדות המזרח (standalone section)',
    permanentUrl: `https://he.wikisource.org/w/index.php?title=%D7%A7%D7%93%D7%99%D7%A9_%D7%99%D7%AA%D7%95%D7%9D&oldid=${OLDID}`,
    historyUrl: 'https://he.wikisource.org/w/index.php?title=%D7%A7%D7%93%D7%99%D7%A9_%D7%99%D7%AA%D7%95%D7%9D&action=history',
    revision: OLDID, revisionTimestamp: '2026-03-24T21:04:48Z',
    license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    attribution: 'Hebrew Wikisource contributors, "קדיש יתום", revision 3000471',
    changes: 'HTML converted to plain text paragraphs; one instruction line moved to notes. Wording unchanged.',
    retrieved: new Date().toISOString().slice(0, 10),
  },
  paragraphs,
}, null, 2) + '\n', 'utf8');
console.log('ok'); console.log(paragraphs.join('\n'));
