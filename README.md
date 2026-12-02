# SederAzkara — סדר אזכרה אישי

Free, open-source, Hebrew-first web app that builds a personal Jewish memorial reading (Tehillim, including the Psalm 119 letters of the deceased's name) in the browser. No backend, no tracking, no accounts. Works offline as a PWA.

**Status: MVP, not yet reviewed religiously. Do not deploy publicly before reviewing `SOURCES.md`.**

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
3. The app is served at `https://<user>.github.io/SederAzkara/`.

## Privacy

Names are processed in the browser only, never put in URLs, never stored. Only font size and chosen tradition are kept in localStorage.

## License

Code: MIT. Texts: see `SOURCES.md`.
