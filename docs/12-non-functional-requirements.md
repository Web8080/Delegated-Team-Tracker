# Non-functional requirements

Author: Victor Ibhafidon
Licence: MIT

Implemented targets, verified in this release:

- Loads as static files; production bundle about 85 kB gzipped JavaScript.
- Every control works without a network connection after first load.
- Responsive from 360 px phones to desktop; no horizontal page overflow.
- Keyboard accessible: visible focus, labelled inputs, radio-group rating.
- Core logic covered by unit tests; typecheck, tests, build and repo check
  run in CI on every push.

Customer deployment design targets:

- 99.9% availability for the hosted service, p95 page load under 2 seconds.
- Weekly snapshot and reminder jobs complete inside 15 minutes.
- Backups restorable to any point in the last 30 days.
