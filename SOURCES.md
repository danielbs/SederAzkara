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

## Reading order and customs — `src/data/minhagim/*.json`
- Psalms: 33, 16, 17, 72, 91, 104, 130, then Psalm 119 by the deceased's given name(s), then the letters נשמה. Same for both traditions.
- **Independent cross-check (Ashkenaz only, partial):** Hebrew Wikisource "תהלים מנוקד ומפוסק/תהלים לבית העלמין", section "תהלים ליום השנה", lists the same psalms in the same order, then name letters and then נשמה. It is a CC BY-SA wiki page, not a rabbinic authority; nothing was copied.
- **Independently reviewed references supplied through ChatGPT (not pages accessed by the coding agent):** Rabbi Yitzhak Ben Yosef, https://www.yeshiva.org.il/ask/156712 ; Rabbi Yosef Ginzburg, https://www.chabad.org.il/Questions/PrintQuestion.asp?ArticleID=764&CategoryID=68 . The agent could not open either page (Cloudflare bot check; no attempt was made to bypass it). The reviewer reports that the sources support the configuration below. This is a second-hand summary; it is **not** formal religious approval.
  - Fixed Psalms 33, 16, 17, 72, 91, 104, 130; Psalm 119 by given name, then נשמה.
  - Ashkenaz: father's name by default. Edot HaMizrach: mother's name by default, alternatives permitted (the form lets the user override).
  - Ashkenaz: Kaddish, then El Maleh Rachamim. Edot HaMizrach: Hashkava, then Kaddish.
  - Kaddish requires a minyan; Hashkava and El Maleh may be said without one.
  - "Kaddish Yehe Shlama" (the Mourner's Kaddish) follows Tehillim; "Kaddish Al Israel" (DeRabbanan) follows Mishnah study. The app contains only the Mourner's Kaddish. The Al Israel paragraph is deliberately **not** added to the Edot HaMizrach Kaddish.
  - Surname and parent letters are off by default (user can tick them).
- **Order on the cemetery page (Wikisource rev. 3089053)** differs: Tehillim, "תפילה אחר הלימוד או תהילים", Kaddish DeRabbanan (right after Tehillim), El Maleh, Mishnah study, Hashkava, Kaddish Yatom (Ashkenaz-Sepharad / Edot HaMizrach). It does not separate El Maleh/Hashkava by tradition. This conflicts in places with the reviewed references (where Kaddish DeRabbanan follows the Mishnah study). **Not applied; listed in RELIGIOUS_REVIEW.md for the human reviewer.**
- Both configs stay `verified: false` and the reader shows an "unverified" notice until the owner approves.

## Supplementary prayers — `src/data/prayers/*.json` (imported 2026-12-02 by `scripts/import-prayers.mjs` (Sefaria), `scripts/import-kaddish-edot.mjs` and `scripts/import-wikisource-prayers.mjs` (Wikisource))
Hebrew wording is verbatim. Only HTML markup was converted (see script header); name placeholders were replaced with the token `{{name}}`. Male and female are separate files. The name inserted is: given name(s) + בן/בת + parent (family name not added).

| File | Status | Source | License | Cross-check |
|---|---|---|---|---|
| `kaddish-ashkenaz.json` | imported, in reading | Sefaria "Siddur Ashkenaz, Kaddish, Mourner's Kaddish 1-7", version "Daat Siddur Ashkenaz" (http://www.daat.ac.il/daat/sidurim/tohen3.htm) | Public Domain (Sefaria metadata) | Wikisource "סידור/נוסח אשכנז/קדיש": consonantal text identical; differences only Sefaria's role labels/responses |
| `kaddish-edot-hamizrach.json` | imported, in reading | Hebrew Wikisource "קדיש יתום", standalone section "נוסח עדות המזרח", **revision 3000471** (https://he.wikisource.org/w/index.php?title=%D7%A7%D7%93%D7%99%D7%A9_%D7%99%D7%AA%D7%95%D7%9D&oldid=3000471) | CC BY-SA 4.0 (site-wide rights info checked via the MediaWiki API) | kavhalacha.co.il: wording differences below |
| `el-maleh-male.json`, `el-maleh-female.json` | imported, in reading (replaced the earlier Sefaria "Yizkor" text) | Hebrew Wikisource "תפילות ומזמורים לבית קברות", sections "לנפטר" / "לנפטרת", **revision 3089053** (https://he.wikisource.org/w/index.php?title=%D7%AA%D7%A4%D7%99%D7%9C%D7%95%D7%AA_%D7%95%D7%9E%D7%96%D7%9E%D7%95%D7%A8%D7%99%D7%9D_%D7%9C%D7%91%D7%99%D7%AA_%D7%A7%D7%91%D7%A8%D7%95%D7%AA&oldid=3089053) | CC BY-SA 4.0 (site-wide, checked via the MediaWiki API) | compared with the former Sefaria text; differences in RELIGIOUS_REVIEW.md |
| `hashkava-male.json`, `hashkava-female.json` | imported, in reading (short form) | Sefaria "Siddur Edot HaMizrach, Fast Days and Mourning, Mourning", "Shaliehsaboo Edition" | CC0 (as reported by Sefaria) | compared with Wikisource rev. 3020102 (candidates below) |
| `hashkava-male-wikisource.json`, `hashkava-female-wikisource.json` | **candidate, review only** (not bundled, not shown) | Hebrew Wikisource "השכבה", sections "השכבה לאיש" / "השכבה לאישה", **revision 3020102** (https://he.wikisource.org/w/index.php?title=%D7%94%D7%A9%D7%9B%D7%91%D7%94&oldid=3020102) | CC BY-SA 4.0 | see differences |

CC BY-SA 4.0 attribution: Hebrew Wikisource contributors — "קדיש יתום" (rev. 3000471), "תפילות ומזמורים לבית קברות" (rev. 3089053), "השכבה" (rev. 3020102, candidates). Share-alike applies to those data files (see `src/data/LICENSES.md`); the application code stays MIT. The same information, with permanent URLs, history links and descriptions of modifications, is shown in the app screen "מקורות ורישיונות" (bundled, works offline).

Licenses of the Sefaria items are as reported by the Sefaria API; I did not independently verify the Daat (Public Domain) or Shaliehsaboo (CC0) claims beyond that metadata.

### Kaddish Yatom, Edot HaMizrach (also called קדיש יהא שלמא) — imported 2026-12-02
- Imported by `scripts/import-kaddish-edot.mjs` from the rendered revision 3000471: only the standalone "נוסח עדות המזרח" box (not the combined comparison, not נוסח ספרד, not נוסח בלדי/מרוקו). Hebrew wording, nikud and "(ועונים: אמן)" responses unchanged. Changes: HTML to plain paragraphs; the instruction line "הקהל עונה אמן ומצטרף…" moved to `notes`. 8 paragraphs.
- License: Hebrew Wikisource is CC BY-SA 4.0 (verified from `siteinfo/rightsinfo` by the script, which fails otherwise). Attribution: Hebrew Wikisource contributors, "קדיש יתום", revision 3000471 (permanent URL above; history: https://he.wikisource.org/w/index.php?title=%D7%A7%D7%93%D7%99%D7%A9_%D7%99%D7%AA%D7%95%D7%9D&action=history). Share-alike applies to `kaddish-edot-hamizrach.json`; the source block in the file records the URL, revision, license and changes. Code stays MIT.
- Not merged with the Ashkenaz Kaddish or with any other nusach.
- **Cross-check against https://kavhalacha.co.il/סידור-תפילה/קדיש-יתום-נוסח-עדות-המזרח** (consonant-level diff, 77% similarity; kavhalacha is only a comparison source, nothing was copied from it). Differences, left unmerged:
  - kavhalacha has an extra paragraph "עַל יִשְׂרָאֵל וְעַל רַבָּנָן … וְאִמְרוּ אָמֵן" (text of Kaddish DeRabbanan) inside its mourner's Kaddish. Wikisource's version does not. **Whether the Edot HaMizrach mourner's Kaddish includes it is a custom question for the owner.**
  - kavhalacha adds "וּגְאֻלָּה" in the יהא שלמא list and "עַמּוֹ" in "לָנוּ וּלְכָל עַמּוֹ יִשְׂרָאֵל" (Wikisource: "לָנוּ וּלְכָל יִשְׂרָאֵל").
  - Spelling/vocalization: פּוּרְקָנֵהּ / פֻּרְקָנֵה, שְׁמֵהּ / שְׁמֵיהּ, דְּקוּדְשָׁא / דְּקֻדְשָׁא, לְעֵֽילָא / לְעֵלָּא, וְרֶוַח / וְרֵיוַח.
  - kavhalacha shows "[אָמֵן]" responses after each paragraph and the note about taking three steps back; Wikisource shows "(ועונים: אמן)" and a note about the congregation joining up to "דאמירן בעלמא".
- Both Kaddish texts (Ashkenaz and Edot HaMizrach) are Mourner's Kaddish texts; neither contains תתקבל (a test checks this).

### Differences found in cross-checks (need human review)
- **El Maleh (now from the cemetery edition, rev. 3089053):** wording "בַּעֲבוּר שֶׁנָּדְבוּ צְדָקָה". The former Sefaria "Yizkor" text had "שֶׁבְּלִי נֶדֶר אֶתֵּן צְדָקָה" and an unclear license, and was removed. Other differences from it: "בְּמַעֲלוֹת/בְּמַעֲלַת", "וְיִצְרֹר/וְיִצְרוֹר", female "כְּזוֹהַר/כְּזֹהַר", "יְיָ/יי". The female text contains an inline variant note "(נ״א: יַסְתִּירָהּ)", shown as in the source. The source says "אין אומרים 'ונאמר אמן' אם אין מניין" (above the male text only); the app shows it for both. The page uses "שם האב", while the Wikisource Hashkava uses "שם האם".
- **Hashkava, Wikisource (candidate) vs Sefaria (shown):** the Wikisource male text adds "הַשֵּׁם הַטּוֹב" and a closing sentence "הוּא וְכָל בְּנֵי יִשְׂרָאֵל הַשּׁוֹכְבִים עִמּוֹ…" that the Sefaria short form lacks. The Wikisource female text opens with two Eshet Chayil verses (with verse letters) and ends "הִיא וְכׇל־בְּנֵי יִשְׂרָאֵל הַשּׁוֹכְבִים עִמּוֹ": **masculine forms in a female text** (compare Sefaria's extended female text: "בְּנוֹת יִשְׂרָאֵל הַשּׁוֹכְבוֹת עִמָּהּ"). It also has a stray cantillation mark on "הִ֣יא". Not corrected; not merged; candidates are not shown. Which Hashkava to show for Edot HaMizrach is a decision for the reviewer.
- **Edot Kaddish cross-checks:** the standalone section (rev. 3000471) is identical, including nikud, to the "עדות המזרח" section on the cemetery page (rev. 3089053). kavhalacha.co.il differs (see above).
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
