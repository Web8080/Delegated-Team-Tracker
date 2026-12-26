# Launch and operations

Author: Victor Ibhafidon
Licence: MIT

## Implemented release runbook

Build with `npm run build`. Deploy the `dist/` folder to Cloudflare Pages
(project `delegated-team-tracker`, config in `wrangler.toml`):

```bash
npx wrangler pages deploy dist --project-name delegated-team-tracker
```

Verify the live URL returns 200, the demo data label is visible, and the
scorecard edits persist after reload. Rollback: redeploy the previous build.

## Customer deployment design operations

- Hosted service with status page, error tracking and uptime alerts.
- Weekly snapshot job monitored; a missed roll is paged before Monday 08:00.
- Support: email, one business day response for pilot companies.
- Incident rule: if reporting is down before a customer meeting deadline,
  owners can still export JSON and run the meeting from the last state.

## Costs

Static demo hosting is free tier. Hosted design cost shape: one small API
instance, managed PostgreSQL, object storage for exports. Pilot scale is tens
of pounds per month; the cost driver at scale is reminder and integration
traffic, not compute.
