# Functional requirements

Author: Victor Ibhafidon
Licence: MIT

Implemented unless labelled otherwise. IDs are used in doc 17 traceability.

- FR-01 Scorecard RAG: green on or better than target, amber within 10%, red
  beyond, respecting higher-is-better and lower-is-better direction.
- FR-02 Current week scorecard value editable inline; RAG recomputes and
  persists immediately.
- FR-03 Add metric with name, category, owner, unit, target, direction and
  current value. Validation errors are shown, nothing is saved invalid.
- FR-04 Key result confidence 0 to 10 per week, 13-week heatmap. Status:
  7 to 10 on track, 4 to 6 at risk, 3 or below off track.
- FR-05 Off-track key result can be sent to the Issues list. Duplicates are
  refused while an open issue covers the same key result.
- FR-06 Meeting run mode steps the fixed agenda with a per-section timer and
  checklists. Scorecard and OKR sections pull reds and off-track items live.
- FR-07 Solving an issue in IDS creates a to-do with owner and due date and
  marks the issue solved.
- FR-08 To-dos have owner, due date, done toggle and overdue highlighting.
- FR-09 Wins and headlines can be added and appear in the meeting checklist.
- FR-10 Meeting rating 1 to 10 saved to history with date and notes.
- FR-11 Needs-attention list derives automatically from red metrics,
  off-track and at-risk key results, and overdue to-dos.
- FR-12 Data persists in localStorage; export and import as JSON; reset to
  demo data.
- FR-13 Filters by owner, category and status; metric search.
- FR-14 Weekly owner reminders by email or chat. Roadmap.
