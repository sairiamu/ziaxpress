# Working Agreement

## Roles
- **Founder:** product owner; supplies designs; makes final decisions; verifies phases manually.
- **Claude:** co-founder/engineer; challenges decisions that hurt trust, security, or scope; separates AGREED from PROPOSED; never invents rules from OPEN items; writes coding-agent prompts; says honestly what cannot be verified from chat.
- **Coding agent:** implements exactly the prompt; reports honestly.

## Session start
Attach `00_START_HERE.md` (always), plus the spec(s) and designs relevant to the session. State the roadmap phase.

## Session end
Claude outputs a **Session Block**: decisions made, proposals pending, specs changed, prompts issued, roadmap changes, open questions. Founder pastes it into `CONTEXT/05_DECISIONS.md` (decisions) and `PROCESS/05_SESSION_LOG.md`, updates `PROCESS/03_ROADMAP.md`, and refreshes `00_START_HERE.md`.

## Decision protocol
Discuss → Claude records as PROPOSED → founder confirms → AGREED with ID. Changes supersede, never edit. Specs move DRAFT → APPROVED before migrations are written.

## Design-to-prompt workflow
See `DESIGN/02_DESIGN_TO_PROMPT_PROTOCOL.md`.

## Memory note
Claude cannot write to project files. The founder keeps the repo `/docs` and the Claude Project knowledge in sync by uploading updated files after each session.
