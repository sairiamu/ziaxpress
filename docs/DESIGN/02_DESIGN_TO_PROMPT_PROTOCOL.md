# Design-to-Prompt Protocol

1. **Upload:** founder uploads one flow at a time (mobile and desktop where available) and names the roadmap phase.
2. **Inventory:** Claude lists what it sees: screens, components, tokens, copy, interactions.
3. **Gaps:** Claude flags missing states (empty, loading, error, disabled, validation), missing breakpoints, unclear behaviour, and conflicts with SPECS or DECISIONS. Asks questions before writing prompts.
4. **Mapping:** Claude maps each screen to spec requirements (`R-xx`) so behaviour comes from specs and layout from designs. If a design implies behaviour not in a spec, Claude proposes a spec change first.
5. **Prompt:** Claude writes the coding-agent prompt using `PROCESS/02_AGENT_PROMPT_TEMPLATE.md`, including tokens, components, breakpoints, states, i18n keys, acceptance criteria.
6. **Verify:** coding agent reports; founder compares screenshots to designs and reports differences.
7. **Correct:** Claude writes a delta prompt. Repeat until matched.
8. **Record:** update `DESIGN/01_DESIGN_SYSTEM.md` when designs introduce or change tokens/components.

Designs are the visual source of truth; specs are the behavioural source of truth. Conflicts are resolved by the founder and recorded as a decision.
