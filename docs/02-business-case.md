# Business case

Author: Victor Ibhafidon
Licence: MIT

## Problem

Delegated work fails quietly. A leader hands a project to a team member, both
intend to follow up, and three weeks later nobody knows it stalled. Chasing
people for updates burns leader time and still misses the quiet items.

## Evidence labels

- Fact: the operating pattern (scorecard, OKRs, weekly meeting) is a proven
  management rhythm used by EOS-run companies and OKR-run teams.
- Assumption: a small leadership team of 5 to 15 people will report weekly if
  reporting takes under five minutes per owner. [Assumption]
- Missing: willingness to pay. No pricing test has run. [Open Question]

## Value

- Leader time recovered: no chasing, reds surface automatically.
- Earlier intervention: a red metric or a confidence drop appears the week it
  happens, not at quarter end.
- Meeting quality: the agenda is fixed and the inputs are reported before the
  meeting, so meeting time goes on solving, not status.

## Costs

Implemented release runs as a static site with browser storage: hosting cost
is effectively zero at demo scale. Customer deployment design adds a backend,
database and auth; see doc 16 for the runbook and cost shape.
