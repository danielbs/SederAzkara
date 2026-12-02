# SederAzkara — סדר אזכרה אישי

Free, open-source, Hebrew-first web app that builds a personal Jewish memorial reading (Tehillim, including the Psalm 119 letters of the deceased's name) in the browser. No backend, no tracking, no accounts. Works offline as a PWA.

**Status: public beta v0.1.0-beta.** Live: https://danielbs.github.io/SederAzkara/

The order of prayers and the texts are still under religious review and are not formally approved; customs differ between communities (see `SOURCES.md` and `RELIGIOUS_REVIEW.md`). Both configurations are marked `verified: false`.

## Development

```
npm install
npm run dev        # dev server
npm run typecheck  # tsc strict
npm test           # vitest
npm run build      # typecheck + production build (base /SederAzkara/)
npm run preview    # serve dist at http://localhost:4173/SederAzkara/
```

Other scripts: `npm run fetch:tehillim` (re-download texts from Sefaria), `node scripts/make-icons.mjs`.

## Deployment (GitHub Pages)

1. Repo Settings → Pages → Source: **GitHub Actions**.
2. Run the "Deploy to GitHub Pages" workflow manually (`workflow_dispatch`). It runs typecheck, tests, build.
3. The app is served at https://danielbs.github.io/SederAzkara/ .

## Privacy

Names are processed in the browser only, never put in URLs, never stored. Only font size and chosen tradition are kept in localStorage.

## License

Code: MIT (`LICENSE`). Texts have their own licenses: Tehillim and some prayers are Public Domain/CC0; the Edot HaMizrach Kaddish and El Maleh Rachamim are CC BY-SA 4.0 (Hebrew Wikisource contributors). See `SOURCES.md`, `src/data/LICENSES.md` and the in-app screen "מקורות ורישיונות".
