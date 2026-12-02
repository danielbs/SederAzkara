// Imports supplementary prayer texts from Sefaria into src/data/prayers/*.json.
// Hebrew wording is copied verbatim; only HTML markup is converted by fixed rules:
//   <em><small>role/season label</small></em>  -> plain label text (seasonal notes in parentheses)
//   <b>, <small>, <big>, <br>                  -> removed / newline
//   name placeholders like (פב"פ), (שם הנפטר בן שם אביו) -> {{name}}
// Licenses are asserted so the script fails if Sefaria's metadata changes.
import { writeFile, mkdir } from 'node:fs/promises';

const API = 'https://www.sefaria.org/api/v3/texts/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function sefaria(ref, license) {
  const url = `${API}${encodeURIComponent(ref.replaceAll(' ', '_')).replaceAll('%2C', ',').replaceAll('%27', "'")}?version=source`;
  let res;
  for (let i = 0; i < 8; i++) {
    res = await fetch(url);
    if (res.status !== 429) break;
    await sleep(4000 * (i + 1));
  }
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  const d = await res.json();
  const v = d.versions[0];
  if (v.license !== license) throw new Error(`${ref}: license ${v.license}, expected ${license}`);
  await sleep(1500);
  return { lines: v.text, versionTitle: v.versionTitle || '(untitled)', license: v.license, versionSource: v.versionSource, url };
}

function clean(html) {
  return html
    .replace(/<em><small>\s*(בעשי”ת:[^<]*)<\/small><\/em>/g, '($1)')
    .replace(/<em><small>([^<]*)<\/small><\/em>/g, '$1')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<\/?(b|small|big|em|i)>/g, '')
    .replace(/\s+\n/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}
const NAME = /\((?:פב"פ|שם הנפטר[ת]? ב[ןנת] שם אבי[הו])\)/g;
const withName = (s) => s.replace(NAME, '{{name}}');
const retrieved = new Date().toISOString().slice(0, 10);
const write = (file, obj) => writeFile(`src/data/prayers/${file}`, JSON.stringify(obj, null, 2) + '\n', 'utf8');

await mkdir('src/data/prayers', { recursive: true });

// 1. Kaddish Yatom, Ashkenaz
{
  const s = await sefaria("Siddur Ashkenaz, Kaddish, Mourner's Kaddish.1-7", 'Public Domain');
  await write('kaddish-ashkenaz.json', {
    id: 'kaddish-ashkenaz', title: 'קדיש יתום', status: 'verified', tradition: 'ashkenaz',
    condition: 'נאמר רק בנוכחות מניין (עשרה מבוגרים).',
    notes: [
      'התוויות "אבל:" ו"קהל:" והתשובות בסוגריים מרובעים מופיעות במקור.',
      'בעשרת ימי תשובה (בעשי”ת) נאמרים הנוסחים המסומנים בסוגריים עגולים.',
    ],
    source: { ref: "Siddur Ashkenaz, Kaddish, Mourner's Kaddish 1-7", versionTitle: s.versionTitle.trim(), license: s.license, versionSource: s.versionSource, retrieved },
    paragraphs: s.lines.map(clean),
  });
}
// 2. El Maleh Rachamim, male/female (Sefaria "Yizkor 9-12")
{
  // Sefaria titles this version "Public Domain" but its license field is "unknown". The text was
  // copied from he.wikipedia.org (site-wide CC BY-SA 4.0), so it is treated as CC BY-SA 4.0 until a human confirms.
  const s = await sefaria('Yizkor.9-12', 'unknown');
  const src = {
    ref: 'Yizkor 9-12', versionTitle: s.versionTitle.trim(), license: 'CC BY-SA 4.0 (presumed; Sefaria license field: unknown)',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', versionSource: s.versionSource, retrieved,
    attribution: 'Hebrew Wikipedia contributors, "יזכור", via Sefaria',
  };
  const [, male, , female] = s.lines;
  if (!male.includes('שם הנפטר בן') || !female.includes('שם הנפטרת בת')) throw new Error('unexpected Yizkor layout');
  await write('el-maleh-male.json', { id: 'el-maleh-male', title: 'אל מלא רחמים', status: 'verified', gender: 'male', source: src, paragraphs: [withName(clean(male))] });
  await write('el-maleh-female.json', { id: 'el-maleh-female', title: 'אל מלא רחמים', status: 'verified', gender: 'female', source: src, paragraphs: [withName(clean(female))] });
}
// 3. Hashkava, male/female (Sefaria Edot HaMizrach, Mourning; CC0)
{
  const s = await sefaria('Siddur Edot HaMizrach, Fast Days and Mourning, Mourning', 'CC0');
  const src = { ref: 'Siddur Edot HaMizrach, Fast Days and Mourning, Mourning', versionTitle: s.versionTitle.trim(), license: s.license, versionSource: s.versionSource, retrieved };
  const L = (n) => s.lines[n - 1];
  if (!L(20).includes('השכבה לאיש') || !L(25).includes('השכבה לאשה')) throw new Error('unexpected Mourning layout');
  const mk = (gender, shortLine, longHeading, extra, longLine, shortSourceLines, longSourceLines) => ({
    id: `hashkava-${gender}`, title: 'השכבה', status: 'verified', gender, source: { ...src, lines: { short: shortSourceLines, extended: longSourceLines } },
    paragraphs: [withName(clean(L(shortLine)))],
    // Not shown in the reading screen until a human decides when it applies.
    optionalExtended: {
      condition: clean(L(longHeading)),
      paragraphs: [...extra.map((n) => clean(L(n))), withName(clean(L(longLine)))],
    },
  });
  await write('hashkava-male.json', mk('male', 21, 22, [23], 24, [21], [22, 23, 24]));
  await write('hashkava-female.json', mk('female', 28, 29, [], 31, [28], [29, 30, 31]));
}
console.log('ok');
