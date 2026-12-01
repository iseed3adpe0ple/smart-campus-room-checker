# Agent Instructions

## Scope

- Single fictional room ("Library Study Room A"). Do not add rooms, users, or accounts.
- No login, no database, no persistence layer. Do not install or wire up
  Supabase (or any backend client), even if tooling suggests it.
- No secrets of any kind in source, config, or prompts. Do not add API keys,
  connection strings, or .env values.
- No external deployments. Local dev and preview only.

## Acceptance criteria (AC1–AC6)

Preserve all six criteria. Do not remove, weaken, or reorder any of them.

- **AC1**: accept a candidate interval only when `0 <= start < end <= 1440`
  and start is strictly after the supplied current time.
- **AC2**: reject a booking longer than 120 minutes.
- **AC3**: reject the request when the room is blocked.
- **AC4**: reject any overlap with an existing booking; touching endpoints are allowed.
- **AC5**: show a clear Available / Unavailable decision without changing stored booking data.
- **AC6**: usable at desktop and mobile width with understandable validation feedback.

## Safe commands

- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`

## Forbidden actions

- No auth.
- No database or `@supabase/supabase-js` usage.
- No secrets or `.env` values.
- No publish/deploy without explicit human approval.
- No new dependencies except test tooling.
- No unrelated refactoring.

## Review gate

Before any change is merged or published:

1. Show the diff.
2. Show the test output.
3. A human approves.

No merge or publish happens without that approval.
