# UX and UI

Author: Victor Ibhafidon
Licence: MIT

## Design

Warm paper background, deep green ink, serif display headings, RAG colour used
only where it carries meaning. Distinct from generic admin dashboards: the
product should feel like a well-run operating meeting, not a CRM.

- App shell with sidebar navigation and live count badges (reds, off-track,
  open issues).
- KPI hierarchy on Overview: six numbers, then the three-piece rhythm, then
  needs attention and the 13-week health trend.
- Dense scorecard table with colour-coded weekly cells and the current week
  editable inline.
- Confidence heatmap: 13 cells per key result, colour scale from red to green.
- SVG icons, no emoji. Focus states visible. Labels on every input.
- Responsive: sidebar collapses to a top bar, grids stack, scorecard table
  scrolls horizontally inside its card.
- Empty states for filters with no matches, clear issues list, all-green week.
- Demo data is labelled in the sidebar at all times.

## Accessibility

Semantic landmarks, aria labels on icon and slider controls, progress bars
with values, rating as a radio group, colour never the only signal (badges
carry text labels).
