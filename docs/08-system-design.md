# System design

Author: Victor Ibhafidon
Licence: MIT

## Implemented

Static single-page application. React, Vite and TypeScript, no UI framework.
Pure logic module (`src/logic.ts`) holds RAG, confidence, escalation,
readiness and attention rules; views render from one state store
(`src/store.tsx`) persisted to localStorage. Deployed as static files to
Cloudflare Pages. Full diagrams are in the README System design section.

First bottleneck: single-browser storage. It is the right trade for a demo
and for a leader evaluating the rhythm, and the wrong trade for a team.

## Customer deployment design

- API service (Node or Python) with PostgreSQL, row-level tenant isolation.
- Auth with SSO and role-based access: leader, owner, viewer.
- Weekly snapshot job rolls the 13-week window every Monday.
- Reminder worker emails owners who have not reported by the deadline.
- Audit log on scorecard edits, confidence changes and issue solves.

## Roadmap

Chat integrations for reporting, public API, multi-company roll-up for groups.
