# AGENTS.md

- Hebrew-first, RTL UI. UI strings Hebrew; code, comments, docs English.
- Stack: React, strict TypeScript, Vite, vite-plugin-pwa, Vitest. No backend, DB, analytics, external runtime APIs, AI/LLM, auth, UI frameworks, Docker.
- Never generate, paraphrase or "fix" religious text. Texts come from documented sources (see SOURCES.md) and stay verbatim in `src/data`.
- Customs live in `src/data/minhagim/*.json`; prayers in `src/data/prayers/index.json`. A prayer is rendered only when `status: "verified"` with text. Unverified content must be marked incomplete in SOURCES.md/TASKS.md.
- Do not silently combine conflicting customs.
- Names: never persist, never in URLs, never sent anywhere.
- Deployment is manual-only until religious review is done. Do not push or change remote settings without explicit approval.
- Before declaring done: `npm run typecheck && npm test && npm run build`.
- Keep it simple; out-of-scope features are listed in ROADMAP.md.
