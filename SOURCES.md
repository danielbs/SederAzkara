# Sources and verification status

## Tehillim (all 150 chapters, 2527 verses) — `src/data/tehillim.json`
- Source: Sefaria API `https://www.sefaria.org/api/v3/texts/Psalms.{chapter}`, version **"Tanach with Nikkud"**
- Underlying source: tanach.us (`http://www.tanach.us/Tanach.xml`)
- License (as reported by Sefaria API): **Public Domain**
- Retrieved: 2026-12-02 via `scripts/fetch-tehillim.mjs`
- Stored verbatim (niqqud, maqaf, sof pasuq, verse boundaries). No cantillation in this edition.
- Automated checks: 150 chapters, 2527 verses, Psalm 119 = 176 verses, each 8-verse group starts with its letter.
- Status: structure verified by tests; **text not proofread by a person**.
- Rejected alternative: "Miqra according to the Masorah" is CC-BY-SA (share-alike) — not needed.

### Ketiv/qere (needs your review)
The source prints ketiv/qere inline as `ketiv [qere]` (65 verses book-wide). Raw data is untouched. At display time `src/utils/qere.ts` keeps only the vocalized qere word for the simple one-word pattern, and throws on anything else. Affected verses in the MVP readings: 17:11, 17:14, 72:17, 119:79, 119:147, 119:161. The source also contains U+200D (ZWJ) inside divine names, kept as is.

## Reading order — `src/data/minhagim/*.json`
- Psalms: 33, 16, 17, 72, 91, 104, 130, then Psalm 119 by name letters, then נשמה letters.
- **Independent cross-check (Ashkenaz only, partial):** Hebrew Wikisource page "תהלים מנוקד ומפוסק/תהלים לבית העלמין", section "תהלים ליום השנה", lists the same psalms in the same order, then the name letters and then the letters נשמה. This is a Wikisource (CC BY-SA) page, not a rabbinic authority; nothing was copied from it. Nothing similar was found for Edot HaMizrach.
- Prayer steps (after the psalms): **ashkenaz** = El Maleh Rachamim (by gender), Kaddish Yatom (Ashkenaz). **sephardi (Edot HaMizrach)** = Hashkava (by gender), Kaddish Yatom (missing, skipped). This pairing follows the sources found (El Maleh text is Ashkenaz-style; Hashkava text is from the Edot HaMizrach siddur) and is **my assumption, not verified**.
- Both configs stay `verified: false`; the reader shows an "unverified" notice.

## Supplementary prayers — `src/data/prayers/*.json` (imported 2026-12-02 by `scripts/import-prayers.mjs`)
Hebrew wording is verbatim. Only HTML markup was converted (see script header); name placeholders were replaced with the token `{{name}}`. Male and female are separate files. The name inserted is: given name(s) + בן/בת + parent (family name not added).

| File | Status | Source | License | Cross-check |
|---|---|---|---|---|
| `kaddish-ashkenaz.json` | imported, in reading | Sefaria "Siddur Ashkenaz, Kaddish, Mourner's Kaddish 1-7", version "Daat Siddur Ashkenaz" (http://www.daat.ac.il/daat/sidurim/tohen3.htm) | Public Domain (Sefaria metadata) | Wikisource "סידור/נוסח אשכנז/קדיש": consonantal text identical; differences only Sefaria's role labels/responses |
| `kaddish-edot-hamizrach.json` | **missing** | none | — | see below |
| `el-maleh-male.json`, `el-maleh-female.json` | imported, in reading | Sefaria "Yizkor 9-12" (version title "Public Domain"), copied from he.wikipedia.org "יזכור" | Sefaria license field **"unknown"**; source site is CC BY-SA 4.0, so treated as **CC BY-SA 4.0 (presumed)** | Wikisource "אל מלא רחמים": same except wording differences below |
| `hashkava-male.json`, `hashkava-female.json` | imported, in reading (short form) | Sefaria "Siddur Edot HaMizrach, Fast Days and Mourning, Mourning", "Shaliehsaboo Edition" | CC0 | Wikisource "השכבה": same wording except differences below |

CC BY-SA 4.0 attribution (El Maleh): Hebrew Wikipedia contributors, "יזכור", https://he.wikipedia.org/wiki/%D7%99%D7%96%D7%9B%D7%95%D7%A8, via Sefaria. Share-alike applies to the El Maleh data files (`el-maleh-*.json`), which stay under CC BY-SA 4.0; the application code remains MIT.

### Kaddish Yatom, Edot HaMizrach — not imported
Sefaria's CC0 Siddur Edot HaMizrach contains Kaddish Titkabal (e.g. in Uva LeSion) but no Mourner's Kaddish. I did not build one from Kaddish Titkabal: removing paragraphs is an editorial decision, and the edition's closing paragraphs differ (no "עושה שלום" in that text). Hebrew Wikisource page "קדיש יתום" has Edot HaMizrach variants, but as CC BY-SA composite templates and mixed with other nuschaot. Nusach Sefard (Sefaria "Siddur Sefard") was deliberately not used. **Needs a decision/source from you.**

### Differences found in cross-checks (need human review)
- **El Maleh wording:** Sefaria/Yizkor: "בַּעֲבוּר שֶׁבְּלִי נֶדֶר אֶתֵּן צְדָקָה" (I will give charity, the Yizkor wording). Wikisource: "בַּעֲבוּר שֶׁנָּדְבוּ צְדָקָה" (charity has been pledged). Which is right for an annual cemetery memorial is a custom question; I used the Sefaria version only because the license is clearer and it was the requested source. Also minor: "בְּמַעֲלַת/בְּמַעֲלוֹת", "וְיִצְרוֹר/וְיִצְרֹר". No source marks one version as for cemetery use.
- **Hashkava short form:** Sefaria's short form ends after "בגן עדן"; Wikisource's short form continues "הוּא וְכָל בְּנֵי יִשְׂרָאֵל הַשּׁוֹכְבִים עִמּוֹ…וְנֹאמַר אָמֵן" (which is in Sefaria's extended form). I show Sefaria's short form. The extended forms (for a great Torah scholar / a distinguished woman, per the source's own headings) are stored under `optionalExtended` and are **not shown**; deciding when they apply is yours.
- **Hashkava source:** the CC0 edition's `versionSource` is just "https://www.sefaria.org" — weak provenance. The edition is Edot HaMizrach but which community it follows is not stated.
- **Kaddish nikud quality:** the Daat text has irregular vocalization (e.g. "בְּחַיֵּיכון", "וְיִתְנַשּא", "עוֹשה" without full nikud). Kept verbatim; please proofread.
- **Kaddish format:** responses appear in brackets "[קהל: אמן]" and role labels "אבל:" / "קהל ואבל:" as in the source. Ten Days of Repentance variants are shown inline in parentheses and labelled "בעשי”ת" (as in the source), for the reader to choose; the app does not know the date.
- **Not Kaddish DeRabbanan / burial Kaddish:** the Ashkenaz text is the Mourner's Kaddish (ends with עושה שלום, no תתקבל, no על ישראל), checked by a test.

### Not done
ברכת בית העלמין and תפילה לעילוי הנשמה are not defined (no source yet). Wikisource has "תפילה על נפטר" and "ברכת בית העלמין" pages (CC BY-SA) as candidates.

## Name conventions
- Separate fields: given name(s), family name (optional), parent's name (optional). בן/בת is generated by the app from the gender field and never enters the letter selection.
- Words inside any field (בן שבתאי, בן־גוריון, בן ציון, בת אל) are never removed or interpreted; regression tests cover them.
- Letters: given name(s), then family name and parent's name only when their checkboxes are ticked. The form previews the exact letters before generating.
- Display: `<given> <family> בן/בת <parent>` (same connector for a mother — needs your confirmation).
- Hyphen and maqaf separate words. Other characters are rejected with an error.
