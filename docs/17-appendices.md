# Appendices

Author: Victor Ibhafidon
Licence: MIT

## Traceability matrix

| Requirement | Implemented in | Verified by |
| --- | --- | --- |
| FR-01 RAG rules | `src/logic.ts` `ragStatus` | tests: ragStatus suites |
| FR-02 Inline edit | `src/views/Scorecard.tsx` | browser check, persistence |
| FR-03 Add metric | `src/views/Scorecard.tsx` | form validation |
| FR-04 Confidence bands | `src/logic.ts` `confidenceStatus` | tests: confidenceStatus |
| FR-05 Escalation dedupe | `src/logic.ts` `escalateKeyResult` | tests: issue escalation |
| FR-06 Meeting run mode | `src/views/Meeting.tsx` | browser check |
| FR-07 IDS solve to to-do | `src/logic.ts` `todoFromIssue` | tests: issue escalation |
| FR-08 To-do overdue | `src/logic.ts` `isOverdue` | tests: to-do overdue |
| FR-09 Wins, headlines | `src/views/Meeting.tsx` | browser check |
| FR-10 Meeting rating | `src/views/Meeting.tsx` | history list |
| FR-11 Needs attention | `src/logic.ts` `needsAttention` | tests: needsAttention |
| FR-12 Persistence, export | `src/store.tsx` | export and import check |
| FR-13 Filters, search | Scorecard and OKR views | browser check |
| FR-14 Reminders | Roadmap | not built |

## Glossary

- **Scorecard**: the set of weekly numbers, one owner each.
- **Key result**: a measurable outcome with a named owner and a due date.
- **Confidence**: owner score 0 to 10 that the key result will land.
- **IDS**: Identify, Discuss, Solve. The issue-solving step of the meeting.
- **Red**: off target beyond the 10% amber band, or confidence 3 or below.
