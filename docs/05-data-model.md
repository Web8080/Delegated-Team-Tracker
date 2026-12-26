# Data model

Author: Victor Ibhafidon
Licence: MIT

Implemented as typed models in `src/types.ts`, persisted as one JSON document
in localStorage. The entity diagram and DBML are generated from the schema by
`scripts/generate-diagrams.mjs`; regenerate with `npm run diagrams`.

- `er-diagram.mmd` in this folder: generated Mermaid erDiagram.
- `data-model.dbml` in this folder: DBML source. Paste into
  [dbdiagram.io](https://dbdiagram.io) to explore interactively.

Entities: member, metric, objective, key_result, issue, todo, meeting_record.
Every metric, key result, issue and to-do carries an `owner_id`. That single
rule is the product: nothing delegated is ownerless.

Weekly series are fixed-length arrays of 13: metric `values` and key result
`confidence`, oldest first, index 12 is the current week. Customer deployment
design normalises these into weekly snapshot rows in PostgreSQL; see doc 08.

Issue and to-do `source` fields record provenance, for example `okr:<id>` for
an escalated key result and `issue:<id>` for a to-do created by IDS. The
escalation dedupe rule reads `source`.
