# Smart Campus Room Availability Checker

A small read-only checker for one fictional room ("Library Study Room A").
It answers one question: can a requested time interval be booked?
It never creates, changes, or deletes bookings.

Originally prototyped in Bolt.new (AI-Driven Software Engineering, Practice #06),
continued here as a code-based project for Practice #13 (team workflow: Git, issues,
branches, pull requests and code review).

All data is fictional: one existing booking 10:00–11:00 AM, current time 9:00 AM.

## Acceptance criteria

| ID | Rule |
|----|------|
| AC1 | Accept only `0 <= start < end <= 1440` and start strictly after the current time |
| AC2 | Duration must be > 0 and ≤ 120 minutes |
| AC3 | Reject when the room is blocked |
| AC4 | Reject any overlap with an existing booking; touching endpoints are allowed |
| AC5 | Clear Available / Unavailable result; stored bookings never change |
| AC6 | Usable at desktop and mobile width with understandable validation feedback |

Note: the course slides number overlap as AC3 and blocked room as AC4.
This repository keeps the numbering from `AGENTS.md`; the rules are the same.

Times are minutes of the day: `540` = 9:00 AM, `1440` = end of day.

## Requirements

- Node.js 18 or newer (tested on Node 22)
- npm

## Setup

```bash
npm ci
```

## Run

```bash
npm run dev       # local dev server (http://localhost:5173)
npm run build     # production build into dist/
npm run preview   # preview the build
```

## Test and check

```bash
npm test          # Vitest unit tests for src/lib/availability.ts
npm run typecheck # TypeScript, no emit
npm run lint      # ESLint
```

## Project layout

```
src/lib/availability.ts       core rules (checkAvailability, overlaps, time helpers)
src/lib/availability.test.ts  unit tests, grouped by acceptance criterion
src/components/RoomChecker.tsx form + result card
src/components/Timeline.tsx    visual day timeline
AGENTS.md                      rules for AI agents working in this repo
```

## Workflow

1. Open an issue with current behavior, expected behavior and acceptance criteria.
2. Create a branch from `main` (`fix/...`, `test/...`, `feat/...`).
3. Commit with a message that references the issue (`Refs #1`, `Fixes #2`).
4. Open a pull request into `main`; never push directly to `main`.
5. A teammate reviews; the author does not self-approve.
6. Merge only when tests pass and a human reviewer has approved.

## Safety rules

- No secrets, `.env` values, accounts, or databases.
- Fictional data only.
- No deployment without explicit human approval (see `AGENTS.md`).
