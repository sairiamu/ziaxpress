# Definition of Done

A task is done only when all apply:
- [ ] Meets every acceptance criterion in the prompt and the referenced spec.
- [ ] Authorization enforced server-side and in RLS; negative tests included (wrong user, wrong seller, anonymous).
- [ ] Inputs validated at the server boundary; client-supplied role/price/seller/payment status ignored.
- [ ] Business rules covered by unit tests; DB rules by pgTAP; critical flows by integration/E2E per `ARCHITECTURE/06_TESTING_STRATEGY.md`.
- [ ] Lint, typecheck, tests, and build run clean; exact output reported.
- [ ] i18n keys in EN and SW; no hard-coded strings.
- [ ] UI tasks: all states implemented (default, hover, focus, loading, empty, error, disabled), responsive at mobile/tablet/desktop, keyboard and contrast checked.
- [ ] Sensitive transitions write audit/history rows.
- [ ] No secrets in client code or logs; no new dependency without approval.
- [ ] Docs updated if behaviour or decisions changed (specs, decisions, roadmap).
- [ ] The agent's report lists what it could **not** verify, honestly.
- [ ] Founder manual verification recorded before marking the phase ✅.
