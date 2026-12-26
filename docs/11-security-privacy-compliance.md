# Security, privacy and compliance

Author: Victor Ibhafidon
Licence: MIT

## Implemented

- No accounts, no server, no analytics, no third-party calls. Data stays in
  the browser that entered it.
- Demo data is fictional and labelled as demo data in the UI.
- Export is a user-initiated JSON download. Import validates shape before
  replacing state and reports errors without destroying current data.
- No secrets in the repository. CI runs a repo check that also scans for
  banned content.

## Customer deployment design

- SSO, role-based access (leader, owner, viewer), tenant isolation.
- Encryption in transit and at rest, daily backups, audit log.
- UK GDPR: data processing agreement, retention controls, export and erasure
  per company, UK or EU data residency option.
- Scorecard and OKR data is business performance data; treat owner-level
  reporting as employee data and keep access inside the leadership team.
