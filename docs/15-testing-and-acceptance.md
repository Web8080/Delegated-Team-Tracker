# Testing and acceptance

Author: Victor Ibhafidon
Licence: MIT

## Implemented

- Vitest unit tests over `src/logic.ts` and the demo seed: RAG both
  directions including boundaries, confidence bands, progress with decreasing
  targets, overdue rules, escalation and dedupe, IDS to-do creation,
  needs-attention ordering, scorecard health, readiness, seed integrity.
- TypeScript strict mode, no unused locals.
- Repo check script fails CI if documents, diagrams, licence or writing
  rules regress.
- Manual browser verification: every view rendered at desktop and mobile
  widths, inline edit recomputes RAG, meeting run mode steps sections.

## Acceptance criteria

- A red metric, an off-track key result and an overdue to-do all appear in
  Needs attention with owner names, without any manual step.
- Solving an issue always produces an owned, dated to-do.
- Export then import restores identical state.
