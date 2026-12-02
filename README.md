# ZiaXpress — Project Foundations

Multi-vendor e-commerce marketplace for Tanzania. One account per person; customers can become sellers; platform admins oversee everything.

**Stack:** Next.js (App Router) · TypeScript (strict) · Supabase (Postgres, Auth, RLS) · Cloudinary · Resend · Vercel

## How these docs are organised

| Folder | Contains | Changes when |
|---|---|---|
| `AGENTS.md` | Entry point and hard rules for any coding agent | Rules change |
| `docs/CONTEXT/` | What and why: vision, scope, users, glossary, decisions, open questions | Product direction changes |
| `docs/SPECS/` | Behavioural specifications per domain (design-independent) | A feature is specified or revised |
| `docs/ARCHITECTURE/` | How: structure, data model, authorization, security, testing, environments | Technical decisions change |
| `docs/PROCESS/` | How we work: roadmap, agent prompts, definition of done, session log | Every session |
| `docs/DESIGN/` | Design system and the design-to-prompt protocol | Designs are uploaded |

## Reading order (humans and agents)
1. `AGENTS.md`
2. `docs/CONTEXT/01_PROJECT_OVERVIEW.md`, `docs/CONTEXT/05_DECISIONS.md`
3. The `docs/SPECS/` file for the domain you are touching
4. `docs/ARCHITECTURE/03_AUTHORIZATION_AND_RLS.md` and `docs/ARCHITECTURE/04_SECURITY.md` before touching data or auth
5. `docs/PROCESS/04_DEFINITION_OF_DONE.md` before reporting completion

## Status conventions
- **AGREED**: confirmed by the founder. Treat as binding.
- **PROPOSED**: recommended, awaiting confirmation. Do not build on it without approval.
- **OPEN**: undecided. Never invent a rule; ask.
- Specs are **DRAFT** until the founder marks them **APPROVED** in `SPECS/00_SPEC_INDEX.md`.

## Where to put this in the repo
Copy the folders into the repository under `/docs` (keep `AGENTS.md` and `README.md` content at repo root or reference them). Claude chat sessions: attach `CONTEXT/01_PROJECT_OVERVIEW.md`, `CONTEXT/05_DECISIONS.md`, `PROCESS/03_ROADMAP.md`, plus the relevant spec.
