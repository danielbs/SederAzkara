// Fetches the full book of Psalms from the Sefaria API ("Tanach with Nikkud",
// Public Domain, derived from tanach.us) and writes src/data/tehillim.json.
// Text is stored verbatim; only HTML tags (if any) are reported, never silently fixed.
import { writeFile, mkdir } from 'node:fs/promises';

const VERSION = "Tanach with Nikkud";
const out = { source: {}, chapters: [] };
for (let ch = 1; ch <= 150; ch++) {
  const url = `https://www.sefaria.org/api/v3/texts/Psalms.${ch}?version=hebrew%7C${encodeURIComponent(VERSION)}`;
  let res;
  for (let attempt = 0; attempt < 8; attempt++) {
    res = await fetch(url);
    if (res.status !== 429) break;
    await new Promise((r) => setTimeout(r, 3000 * (attempt + 1)));
  }
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  await new Promise((r) => setTimeout(r, 500));
  const d = await res.json();
  const v = d.versions[0];
  if (v.versionTitle !== VERSION) throw new Error(`unexpected version ${v.versionTitle}`);
  if (ch === 1) {
    out.source = {
      site: 'Sefaria', api: 'https://www.sefaria.org/api/v3/texts/Psalms.{chapter}',
      versionTitle: v.versionTitle, license: v.license, versionSource: v.versionSource,
      retrieved: new Date().toISOString().slice(0, 10),
    };
  }
  if (v.license !== 'Public Domain') throw new Error(`license ${v.license}`);
  if (v.text.some((t) => /<[^>]+>/.test(t))) console.warn(`HTML tags in chapter ${ch}`);
  out.chapters.push({ chapter: ch, verses: v.text });
}
await mkdir('src/data', { recursive: true });
await writeFile('src/data/tehillim.json', JSON.stringify(out, null, 1) + '\n', 'utf8');
console.log('ok', out.chapters.length, out.chapters.reduce((n, c) => n + c.verses.length, 0));
