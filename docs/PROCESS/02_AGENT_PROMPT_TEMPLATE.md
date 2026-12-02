# Coding Agent Prompt Template

Every prompt Claude writes follows this structure.

```
# Task: <short title>
Phase: <roadmap phase>   Depends on: <earlier tasks>   Specs: <SPECS files>   Decisions: <D-/P- IDs>

## Context
<2–5 lines: what this is and why. Point to docs/AGENTS.md and the relevant spec.>

## Goal
<one paragraph, outcome-focused>

## Design reference
<screen names/images; layout by breakpoint; tokens; components used or created>  (omit for non-UI tasks)

## Requirements
- Functional: ...
- States: default, hover, focus, loading, empty, error, disabled (UI tasks)
- Responsive: mobile (<640), tablet, desktop (UI tasks)
- i18n: all strings via keys (EN + SW)
- Accessibility: labels, focus order, contrast AA, touch targets

## Security and data rules
- Authorization server-side and in RLS (never UI only)
- Do not trust client-supplied role, price, seller_id, payment status
- Validate inputs at the server boundary

## Constraints (do NOT)
- Do not change the stack or add dependencies without asking
- Do not create migrations unless this task says so
- Do not implement anything marked OPEN or PROPOSED
- Do not implement outside this scope

## Acceptance criteria
- [ ] ...

## Process
1. Read docs/AGENTS.md and the referenced specs. Inspect existing code first.
2. State a short plan (files, risks, assumptions) before implementing.
3. Implement only the agreed scope.
4. Add/update tests (business rules, authorization).
5. Run lint, typecheck, tests, build.

## Report back with
Files changed · migrations · commands run with exact results · what you could not verify · assumptions · follow-ups.
Never claim a test, deployment, or database change succeeded unless it actually did.
```

## Correction prompts
After the founder reports differences (screenshot or description), Claude writes a **delta prompt**: what is wrong, expected vs actual, files likely involved, and the same acceptance/report rules.
