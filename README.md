# Delegated

**Live demo:** https://delegated-team-tracker.pages.dev

<img src="public/logo.svg" width="72" alt="Delegated logo" />

**Track everything you delegate. Nothing falls through the cracks.**

Delegated runs the weekly operating rhythm for a leadership team in three
pieces: a Weekly Scorecard where every owner reports their key numbers, an
OKR Tracker where every goal has a measurable outcome and a named owner, and
a Weekly Meeting with the same agenda every week where off-track items drop
into an Issues list and get solved. Nothing relies on remembering to follow
up. Quiet items sit red in front of the whole team.

The demo loads fictional data for Northgate Home Services, labelled as demo
data in the app. Edit anything: it saves in your browser. Export and import
the whole tracker as JSON, or reset to the demo.

![Delegated overview dashboard](docs/screenshot.png)

## Documents

1. [Product definition](docs/01-product-definition.md)
2. [Users and workflows](docs/02-users-and-workflows.md)
3. [Functional requirements](docs/03-functional-requirements.md)
4. [UX and UI](docs/04-ux-and-ui.md)
5. [Data model](docs/05-data-model.md)
6. [System design](docs/06-system-design.md)
7. [Security, privacy and compliance](docs/07-security-privacy-compliance.md)
8. [Testing and acceptance](docs/08-testing-and-acceptance.md)
9. [Launch and operations](docs/09-launch-and-operations.md)

## What it does

- **Overview.** Six KPIs, an auto-derived Needs attention list (red metrics,
  at-risk and off-track key results, overdue to-dos, all with owner names),
  the three-piece weekly rhythm, and a 13-week scorecard health trend.
- **Weekly Scorecard.** Metrics grouped by category, one owner each, 13 weeks
  of values colour-coded against target. Green on or better than target,
  amber within 10%, red beyond, respecting higher-is-better and
  lower-is-better. Current week edits inline and recomputes instantly.
- **OKR Tracker.** Objectives and key results with progress bars and a
  13-week confidence heatmap. Confidence 7 to 10 on track, 4 to 6 at risk,
  3 or below off track. Off-track key results send to the Issues list with
  one click, deduplicated. Delegate something new with owner, measurable
  outcome and date.
- **Weekly Meeting.** Fixed 90-minute agenda: Wins 5, Scorecard review 5,
  OKR review 5, Headlines 5, To-do review 5, IDS 60, Conclude 5. Run mode
  steps sections with a timer and checklists, pulling reds and off-track
  items in live. Solving an issue in IDS creates a to-do with an owner and a
  date. Conclude with a 1 to 10 rating saved to meeting history.
- **Team.** Ownership load and reds per member.

## Run it

```bash
npm install
npm run dev        # local development
npm test           # unit tests
npm run build      # production build to dist/
npm run check      # repo check: docs, diagrams, writing rules
```

Deploy the static build to Cloudflare Pages:

```bash
npx wrangler pages deploy dist --project-name delegated-team-tracker
```

## System design

Implemented: a static single-page application. React, Vite and TypeScript,
custom CSS design system, no UI framework, no runtime network calls. State
lives in one store persisted to localStorage, with JSON export and import.
First bottleneck is single-browser storage; the customer deployment design
(API, PostgreSQL, SSO, reminders) is in
[doc 08](docs/08-system-design.md) and labelled as design, not built.

### High-Level Design

![Delegated Team Tracker architecture diagram](docs/diagrams/readme-1-architecture.png)

<details>
<summary>Diagram source</summary>

```mermaid
flowchart TB
    subgraph Browser["Browser (Implemented)"]
        UI["Views: Overview, Scorecard, OKR, Meeting, Team"]
        Store["State store (React context)"]
        Logic["Pure logic: RAG, confidence, escalation, readiness"]
        Seed["Deterministic demo seed"]
        LS[("localStorage")]
        UI -->|read state, dispatch updates| Store
        Store -->|derive status| Logic
        Store -->|persist JSON, synchronous| LS
        Seed -->|first load, reset| Store
    end
    subgraph Hosting["Static hosting (Implemented)"]
        Pages["Cloudflare Pages"]
    end
    Pages -->|HTTPS static files| UI
    subgraph Customer["Customer deployment design (not built)"]
        API["API service"]
        DB[("PostgreSQL, tenant isolated")]
        Jobs["Snapshot and reminder jobs"]
        API --> DB
        Jobs --> DB
    end
    UI -.->|future: HTTPS API| API
```

</details>

### Low-Level Design

![Delegated Team Tracker class diagram diagram](docs/diagrams/readme-2-class-diagram.png)

<details>
<summary>Diagram source</summary>

```mermaid
classDiagram
    class AppState {
        +Member[] members
        +Metric[] metrics
        +Objective[] objectives
        +KeyResult[] keyResults
        +Issue[] issues
        +Todo[] todos
        +MeetingRecord[] meetings
    }
    class Member { +string id +string name +string role }
    class Metric {
        +string ownerId
        +number target
        +Direction direction
        +number[] values
    }
    class KeyResult {
        +string objectiveId
        +string ownerId
        +number[] confidence
    }
    class Issue { +string ownerId +string source +status }
    class Todo { +string ownerId +string due +boolean done }
    class Logic {
        +ragStatus(metric, value) Rag
        +confidenceStatus(score) KrStatus
        +krProgress(kr) number
        +needsAttention(state, today) AttentionItem[]
        +escalateKeyResult(state, kr, today) Issue
        +todoFromIssue(issue, title, owner, due) Todo
        +meetingReadiness(state) Readiness
    }
    class Store {
        +AppState state
        +update(fn)
        +resetDemo()
        +exportState() string
        +importState(json) string
    }
    AppState "1" o-- "*" Member
    AppState "1" o-- "*" Metric
    AppState "1" o-- "*" KeyResult
    AppState "1" o-- "*" Issue
    AppState "1" o-- "*" Todo
    Member "1" --> "*" Metric : owns
    Member "1" --> "*" KeyResult : owns
    Store --> AppState : holds and persists
    Logic --> AppState : derives, never mutates
```

</details>

Patterns actually used: unidirectional data flow (views dispatch updates to
one store), pure functions for all business rules, deterministic seed data,
provenance strings (`okr:<id>`, `issue:<id>`) for escalation dedupe.

### Weekly rhythm, ASCII drill-down

```text
  Leader delegates
        |
        v
  OKR Tracker ---- owner updates confidence weekly ----+
        |                                               |
        | off track (3 or below)                        v
        +-----------------> Issues list          Weekly Meeting
        |                       ^                (fixed agenda,
  Weekly Scorecard              |                 run mode, timer)
  owners report numbers         |                       |
        |                       +---- IDS: Identify, ---+
        | red metric                  Discuss, Solve
        v                                     |
  Overview: Needs attention                   v
  (reds first, owner named)            To-do: owner + date
                                               |
                                               v
                                        Reviewed next week
```

### Data model

Generated from the schema in `src/types.ts` by
`scripts/generate-diagrams.mjs`. DBML source:
[docs/data-model.dbml](docs/data-model.dbml), paste into
[dbdiagram.io](https://dbdiagram.io) to explore interactively.

![Delegated Team Tracker data model diagram](docs/diagrams/readme-3-data-model.png)

<details>
<summary>Diagram source</summary>

```mermaid
erDiagram
    MEMBER ||--o{ METRIC : "owns"
    MEMBER ||--o{ KEY_RESULT : "owns"
    OBJECTIVE ||--o{ KEY_RESULT : "contains"
    MEMBER ||--o{ ISSUE : "owns"
    MEMBER ||--o{ TODO : "owns"
    MEMBER {
        string id PK
        string name
        string role
        string colour
    }
    METRIC {
        string id PK
        string name
        string category
        string owner_id FK
        string unit
        number target
        string direction
        number_array values
    }
    OBJECTIVE {
        string id PK
        string title
        string quarter
    }
    KEY_RESULT {
        string id PK
        string objective_id FK
        string title
        string owner_id FK
        date due
        string unit
        number start_value
        number target_value
        number current_value
        number_array confidence
    }
    ISSUE {
        string id PK
        string title
        string owner_id FK
        string priority
        string status
        string source
        date created_at
    }
    TODO {
        string id PK
        string title
        string owner_id FK
        date due
        boolean done
        string source
    }
    MEETING_RECORD {
        string id PK
        date date
        number rating
        string notes
    }```

</details>

## Testing

Vitest unit tests cover RAG boundaries in both directions, confidence bands,
progress with decreasing targets, overdue rules, escalation and dedupe, IDS
to-do creation, needs-attention ordering, scorecard health, meeting readiness
and demo seed integrity. CI runs typecheck, tests, build and the repo check
on every push.

## Limitations

Single-browser storage by design in this release: no accounts, no sync, no
reminders. Those are Customer deployment design and Roadmap items in the
documents above, labelled as such wherever they appear.

## Licence

MIT. Author: Victor Ibhafidon.
