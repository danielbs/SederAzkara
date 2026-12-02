# Tasks

## Done
- [x] Repo docs, MIT license, .gitignore
- [x] Source investigation: Sefaria "Tanach with Nikkud" (Public Domain), full Tehillim fetched
- [x] Vite + React + strict TS + PWA scaffold, subpath `/SederAzkara/`
- [x] Hebrew utils (letters, finals, niqqud stripping, validation, numerals)
- [x] Psalm 119 group selection; נשמה; parent option
- [x] Tradition configs, prayer data structure (all prayers `missing`)
- [x] Form, reader (TOC, font size, wake lock), update banner
- [x] Tests (62 unit) incl. dataset validation; typecheck; build
- [x] Manual-only Pages workflow

## Open (needs owner)
- [ ] Verify reading order per tradition; configs are `verified: false`, identical candidates
- [x] Imported Kaddish (Ashkenaz), El Maleh m/f, Hashkava m/f (short) with cross-checks
- [x] Edot HaMizrach Kaddish Yatom imported from Wikisource rev. 3000471 (CC BY-SA 4.0), cross-checked with kavhalacha
- [ ] Decide whether the Edot mourner's Kaddish includes the "על ישראל ועל רבנן" paragraph (kavhalacha has it, Wikisource does not)
- [x] yeshiva.org.il / chabad.org.il reviewed independently (via ChatGPT) and recorded in SOURCES.md; still needs formal religious approval of the configs
- [x] Config applied (unapproved): default parent by tradition, Kaddish→El Maleh (Ashkenaz), Hashkava→Kaddish (Edot), minyan notes
- [x] Playwright e2e (11 tests) and screenshots in screenshots/
- [x] El Maleh licensing resolved: replaced by Wikisource cemetery edition rev. 3089053 (CC BY-SA 4.0)
- [x] Hashkava Wikisource rev. 3020102 imported as review-only candidates; differences flagged (incl. masculine forms in the female text)
- [x] In-app sources/licenses screen (offline) and RELIGIOUS_REVIEW.md (generated; `npm run review:doc`)
- [x] Empty parent name: no dangling בן/בת (unit + e2e tests)
- [ ] Reviewer: choose Hashkava version for Edot HaMizrach; when the extended forms apply; keep or drop the "(נ״א: יַסְתִּירָהּ)" note
- [ ] Reviewer: Kaddish DeRabbanan placement (cemetery page vs reviewed references) — not in the app
- [ ] Decide which prayers belong to which tradition and when hashkava extended applies
- [ ] Cemetery blessing and elevation prayer: not defined
- [ ] Review ketiv/qere handling (see SOURCES.md)
- [ ] Check name conventions (see SOURCES.md)
- [ ] Visual/browser check on devices (not done: browser extension unavailable)
- [ ] Verify offline behavior in a real browser
