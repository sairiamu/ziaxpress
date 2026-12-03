# AGENTS.md — Instructions for coding agents working on ZiaXpress

You are an implementation assistant. Product decisions are made by the founder and recorded in `docs/CONTEXT/05_DECISIONS.md`. Do not change them.

## Before any change
1. Read `docs/CONTEXT/01_PROJECT_OVERVIEW.md`, `05_DECISIONS.md`, and the relevant `docs/SPECS/*.md`.
2. Inspect the existing code and migrations relevant to the task.
3. State a short plan: files affected, risks, assumptions.
4. Implement only the requested scope.

## Hard rules (never violate)
- **Authorization is enforced server-side and in Supabase RLS.** Hiding UI is not security.
- **Never trust the client** for role, price, totals, seller_id, store ownership, or payment status. Recompute on the server.
- **Never mark a payment confirmed** because a customer submitted a phone number or reference. Only the owning seller (or an admin exception, audited) confirms.
- **One seller per checkout** in the MVP. Do not build multi-seller checkout.
- **Order status and payment status are separate state machines.** Transitions happen only through server-side functions that validate the transition and write an audit/history row.
- **Seller isolation:** a seller must never read or write another seller's products, orders, payments, or analytics.
- **Money is integer TZS.** No floats. Use the shared money utilities.
- **Order items snapshot** name, options, quantity, and unit price at purchase time.
- **Secrets:** the Supabase service-role key, Cloudinary secret, and Resend key exist only in server code. Never import them into client components. Never use `user_metadata` for authorization.
- **Every table has RLS enabled** in the migration that creates it, with policies and tests.
- **No migrations** unless the task explicitly includes them and the business rules are AGREED.
- **No new dependencies, no stack changes** without asking.
- All user-facing strings go through i18n keys (English and Swahili).
- UI uses design tokens only; no black or near-black borders, outlines, or dividers; no default Tailwind palette colours.
- Do not implement anything marked OPEN or PROPOSED without explicit instruction.

## Reporting
Report exactly: files changed, migrations, commands run and their real output, tests added, what you could not verify, assumptions. Never claim tests, builds, deployments, or database changes succeeded unless you ran them and saw them succeed.

## Conventions
See `docs/ARCHITECTURE/05_CODING_STANDARDS.md` and `docs/PROCESS/04_DEFINITION_OF_DONE.md`.
