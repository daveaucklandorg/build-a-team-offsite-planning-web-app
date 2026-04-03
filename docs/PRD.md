# Product Requirements Document: Team Offsite Planner

**Version:** 1.0
**Date:** 2026-04-03
**Status:** Draft
**Author:** Phoebe (AI) / Ticket #332

---

## 1. Problem Statement

Planning a company offsite is a coordination nightmare spread across spreadsheets, email threads, Slack polls, and shared docs. There is no single tool that handles the full lifecycle — attendee management, activity voting, room assignments, budget tracking, and itinerary building — in one place. Teams waste hours reconciling information across tools, and organisers lose visibility into preferences, costs, and logistics.

**This app consolidates offsite planning into a single, lightweight web application** that an organiser can set up in minutes and share with the team.

---

## 2. Target Users

| Role | Description |
|---|---|
| **Organiser** | The person (or small team) responsible for planning the offsite. Creates the event, manages budget, finalises itinerary. Typically an office manager, team lead, or EA. |
| **Attendee** | Team members invited to the offsite. They RSVP, express rooming preferences, vote on activities, and view the final itinerary. |

**Company size sweet spot:** 10–100 people. Small enough that enterprise procurement isn't needed; large enough that spreadsheet coordination breaks down.

---

## 3. Core Features (MVP)

### 3.1 Event Setup & Management
The organiser creates an offsite event with basic details: name, dates, location, description.

**Acceptance Criteria:**
- Organiser can create an event with name, start date, end date, location (free text), and description.
- Event gets a unique shareable link (no login required for attendees to view — magic link or simple passcode).
- Organiser can edit all event details after creation.
- Event has a status: `draft` → `open` → `locked` → `archived`.

### 3.2 Attendee List & RSVP
Manage who's coming.

**Acceptance Criteria:**
- Organiser can add attendees by name + email (bulk paste supported, one per line).
- Each attendee receives a unique magic link to access the event.
- Attendees can RSVP: `attending`, `not attending`, `maybe`.
- Organiser sees a live attendee summary: confirmed / declined / pending counts.
- Attendees can update their RSVP until the event is locked.

### 3.3 Activity Options & Voting
Propose and vote on offsite activities.

**Acceptance Criteria:**
- Organiser (or attendees, if enabled) can propose activities with: name, description, estimated duration, estimated cost per person, optional image URL.
- Attendees can upvote/downvote activities (one vote per activity per person).
- Activity list sorts by net votes (descending).
- Organiser can mark activities as `confirmed`, `rejected`, or `tentative`.
- Confirmed activities can be dragged into the itinerary (see 3.6).

### 3.4 Rooming Preferences
Collect and manage room assignments.

**Acceptance Criteria:**
- Organiser defines available room types: e.g. "Single", "Double", "Suite" — each with a name, capacity, and nightly cost.
- Attendees select their preferred room type and optionally specify a roommate preference (free text or pick from attendee list).
- Organiser sees a rooming matrix: who wants what, who wants to room with whom.
- Organiser can manually assign rooms; assignments are visible to the attendee.
- Unassigned attendees are flagged.

### 3.5 Budget Tracker
Track costs at the event level.

**Acceptance Criteria:**
- Organiser sets a total budget for the event.
- Line items can be added: description, category (accommodation, travel, food, activities, other), amount, status (`estimated`, `booked`, `paid`).
- Running totals shown: total budget, total estimated, total booked/paid, remaining.
- Per-person cost breakdown available (total ÷ confirmed attendees).
- Budget bar shows visual progress (green/amber/red thresholds at 80%/100%).

### 3.6 Itinerary Builder
Build and share the day-by-day schedule.

**Acceptance Criteria:**
- Organiser can create time blocks per day: start time, end time, title, description, location (optional).
- Confirmed activities can be added to time slots.
- Itinerary displays as a clean day-by-day timeline.
- Attendees can view the itinerary (read-only).
- Itinerary is printable / exportable as PDF (stretch — not required for MVP).

### 3.7 Simple Polls
Ad-hoc polls for quick decisions.

**Acceptance Criteria:**
- Organiser can create a poll: question + 2–10 options.
- Attendees vote (single choice or multiple choice, set at poll creation).
- Results visible in real-time (bar chart or simple counts).
- Polls can be closed by the organiser.
- Anonymous voting option (toggle at poll creation).

---

## 4. Data Model

```
Event
  id              UUID (PK)
  name            string
  description     text
  location        string
  start_date      date
  end_date        date
  status          enum (draft, open, locked, archived)
  budget_total    decimal
  passcode        string (nullable, for simple access control)
  created_at      timestamp
  updated_at      timestamp

Attendee
  id              UUID (PK)
  event_id        UUID (FK → Event)
  name            string
  email           string
  rsvp_status     enum (pending, attending, not_attending, maybe)
  magic_token     string (unique, for magic link access)
  created_at      timestamp

RoomType
  id              UUID (PK)
  event_id        UUID (FK → Event)
  name            string
  capacity        integer
  nightly_cost    decimal

RoomPreference
  id              UUID (PK)
  attendee_id     UUID (FK → Attendee)
  room_type_id    UUID (FK → RoomType)
  roommate_pref   string (nullable — free text or attendee name)

RoomAssignment
  id              UUID (PK)
  attendee_id     UUID (FK → Attendee)
  room_type_id    UUID (FK → RoomType)
  room_label      string (e.g. "Room 204")

Activity
  id              UUID (PK)
  event_id        UUID (FK → Event)
  name            string
  description     text
  duration_mins   integer
  cost_per_person decimal
  image_url       string (nullable)
  status          enum (proposed, confirmed, rejected, tentative)
  created_by      UUID (FK → Attendee, nullable)

ActivityVote
  id              UUID (PK)
  activity_id     UUID (FK → Activity)
  attendee_id     UUID (FK → Attendee)
  vote            enum (up, down)
  UNIQUE(activity_id, attendee_id)

BudgetItem
  id              UUID (PK)
  event_id        UUID (FK → Event)
  description     string
  category        enum (accommodation, travel, food, activities, other)
  amount          decimal
  status          enum (estimated, booked, paid)

ItineraryBlock
  id              UUID (PK)
  event_id        UUID (FK → Event)
  day_date        date
  start_time      time
  end_time        time
  title           string
  description     text (nullable)
  location        string (nullable)
  activity_id     UUID (FK → Activity, nullable)
  sort_order      integer

Poll
  id              UUID (PK)
  event_id        UUID (FK → Event)
  question        string
  allow_multiple  boolean (default false)
  is_anonymous    boolean (default false)
  is_closed       boolean (default false)
  created_at      timestamp

PollOption
  id              UUID (PK)
  poll_id         UUID (FK → Poll)
  text            string
  sort_order      integer

PollVote
  id              UUID (PK)
  poll_option_id  UUID (FK → PollOption)
  attendee_id     UUID (FK → Attendee)
  UNIQUE(poll_option_id, attendee_id) — if not allow_multiple, enforce one vote per poll at app layer
```

---

## 5. Page / Component Breakdown

### Pages

| Page | Route | Access | Description |
|---|---|---|---|
| **Landing / Home** | `/` | Public | Create new event or enter event code |
| **Event Dashboard** | `/event/:id` | Organiser | Overview: attendee count, budget summary, upcoming items |
| **Attendee View** | `/event/:id/attend/:token` | Attendee (magic link) | RSVP, preferences, polls, itinerary — all in one scrollable page |
| **Attendee List** | `/event/:id/attendees` | Organiser | Full attendee table with RSVP status, bulk add |
| **Activities** | `/event/:id/activities` | Both | Propose, vote, manage activities |
| **Rooming** | `/event/:id/rooming` | Both (write: organiser) | Preferences (attendee) / assignments (organiser) |
| **Budget** | `/event/:id/budget` | Organiser | Line items, totals, per-person breakdown |
| **Itinerary** | `/event/:id/itinerary` | Both (write: organiser) | Day-by-day timeline builder |
| **Polls** | `/event/:id/polls` | Both | Create (organiser) / vote (attendee) |

### Key Components

- `EventHeader` — name, dates, location, status badge
- `AttendeeTable` — sortable table with RSVP chips
- `BulkAddModal` — paste names/emails to add attendees
- `ActivityCard` — name, description, votes, status badge, vote buttons
- `BudgetTable` — editable line items with running totals
- `BudgetBar` — visual budget progress indicator
- `ItineraryTimeline` — vertical timeline grouped by day
- `TimeBlockEditor` — modal/inline editor for itinerary blocks
- `PollCard` — question, options, vote buttons, results bar chart
- `RoomPreferenceForm` — room type selector + roommate preference
- `RoomAssignmentMatrix` — organiser view of all preferences + assignments

---

## 6. Tech Stack

| Layer | Choice | Rationale |
|---|---|---|
| **Frontend** | React + TypeScript | Industry standard, large ecosystem, fast to build |
| **UI Framework** | Tailwind CSS + shadcn/ui | Clean defaults, accessible components, minimal config |
| **Routing** | React Router v7 | Standard SPA routing |
| **State** | React Query (TanStack Query) | Server state management, caching, optimistic updates |
| **Backend** | Node.js + Express (TypeScript) | Same language as frontend, simple REST API |
| **Database** | SQLite (via better-sqlite3) | Zero-config, single-file, perfect for small-medium scale. Migrate to Postgres if needed later. |
| **ORM** | Drizzle ORM | Type-safe, lightweight, good SQLite support |
| **Auth** | Magic links (no passwords) | Minimal friction — attendees click a link, organisers set a simple passcode or use email-based magic link |
| **Build** | Vite | Fast dev server, good defaults |
| **Deploy** | Single VPS or container | SQLite = single-process simplicity. Docker optional. |
| **Testing** | Vitest (unit) + Playwright (e2e) | Vite-native testing, real browser e2e |

**Monorepo structure:**
```
/
├── apps/
│   ├── web/          # React frontend
│   └── api/          # Express backend
├── packages/
│   └── shared/       # Shared types, validation schemas
├── docs/
│   └── PRD.md
├── package.json      # Workspace root
└── turbo.json        # Turborepo (optional, for build orchestration)
```

---

## 7. Out of Scope (MVP)

These are explicitly **not** in the first version:

- **User accounts / login system** — magic links only, no registration
- **Payment processing** — budget tracking is informational only, no Stripe/payments
- **Email notifications** — magic links are shared manually (Slack, email copy-paste). Automated email delivery is a fast-follow.
- **Real-time collaboration** — standard request/response; no WebSockets for live cursors or co-editing
- **Mobile native app** — responsive web only
- **Multi-event dashboard** — each event is standalone; no "my events" view
- **Permissions beyond organiser/attendee** — no roles like "co-organiser" or "viewer"
- **Calendar integration** — no Google Calendar / Outlook sync
- **Map / venue integration** — locations are free text
- **File uploads** — no document or image hosting (image URLs only for activities)
- **Internationalisation / multi-language**
- **Accessibility audit** — use semantic HTML + shadcn defaults (which are decent), but no formal WCAG audit
- **PDF export of itinerary** — stretch goal, not MVP

---

## 8. Success Metrics (Post-Launch)

Not required for MVP build, but useful to define intent:

- An organiser can go from zero to "shareable event with attendee links" in under 5 minutes.
- An attendee can RSVP + set rooming preference + vote on activities in under 3 minutes.
- Budget tracker stays accurate to actual spend within organiser's inputs.
- Zero data loss (SQLite WAL mode, regular backups).

---

## 9. Open Questions

1. **Should attendees be able to propose activities, or only organisers?** → MVP: config toggle per event, default organiser-only.
2. **Email delivery for magic links?** → Deferred. V1 relies on organiser copying/pasting links. Fast-follow with SendGrid or Resend.
3. **Multi-day events spanning weeks?** → Supported by date range, but UI optimised for 2–5 day events.
