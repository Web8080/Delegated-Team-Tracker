# Integrations

Author: Victor Ibhafidon
Licence: MIT

## Implemented

- JSON export and import. The whole tracker is one portable document.
- No external calls at runtime. The app works offline after first load.

## Customer deployment design

- Accounting (Xero, QuickBooks) to feed finance metrics automatically.
- CRM and job-management systems to feed demand and capacity metrics.
- Calendar invite for the weekly meeting with the agenda attached.
- Email and chat reminders for owners who have not reported.

## Roadmap

- Webhooks when a metric turns red or confidence drops to 3 or below.
- Public API for custom scorecard feeds.

Integration rule: automated feeds write the same weekly value an owner would
type. The owner still owns the number and can override with a note.
