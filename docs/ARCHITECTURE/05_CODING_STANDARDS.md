# Coding Standards

- **TypeScript strict**, no `any` without a comment; no non-null assertions on external data.
- **Validation:** zod at server boundaries; derive TS types from schemas. Never trust client data.
- **Server first:** Server Components by default; client components only for interactivity. Mutations via server actions or route handlers that follow the layering rules in Architecture 01.
- **Errors:** typed domain errors mapped to user-safe messages; no thrown strings; no swallowed errors.
- **Money:** only through `lib/money` (integer TZS, formatting helpers). Never use floating-point for money.
- **Phones:** only through `lib/phone` (E.164 normalise/validate).
- **Dates:** store UTC `timestamptz`; display in `Africa/Dar_es_Salaam` (EAT, UTC+3, no DST).
- **i18n:** no literal UI strings; keys only; both locales updated in the same change.
- **State machines:** transitions defined as data tables + one function each; exhaustive tests.
- **Naming:** domain terms from `CONTEXT/04_GLOSSARY.md`; DB `snake_case`, TS `camelCase`, components `PascalCase`.
- **Commits/PRs:** small, one purpose, Conventional Commits; each PR lists spec/decision IDs, tests, and screenshots for UI.
- **Lint/format:** ESLint + Prettier (or Biome) enforced in CI; no warnings tolerated.
- **Accessibility:** semantic HTML, labels, focus order, visible focus, contrast AA, touch targets ≥ 44px, keyboard operable.
- **Performance:** avoid client waterfalls, lazy-load below-fold, use `next/image` with Cloudinary loader, cache public data with revalidation.
- **Comments:** explain *why*; every service-role usage and `security definer` function gets a justification comment.
- **Dependencies:** minimal; add only with approval and a stated reason.
