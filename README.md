# go-links

A small internal URL shortcut service. Create shortcuts like `go/oncall` or
`go/design-system`, browse/search existing ones, and visiting the shortcut
redirects you to its destination.

## Stack

- **Server**: Express + TypeScript, SQLite (`better-sqlite3`) for storage, `zod` for validation.
- **Client**: React + TypeScript (Vite), `react-router-dom` for the two views.

Two separate packages (`server/`, `client/`) rather than one full-stack
framework, so the API boundary is explicit — the client only ever talks to
the server over HTTP, the same way a second client (CLI, Slack bot, browser
extension) would.

## How it works

- `POST /api/links`, `GET /api/links?q=`, `DELETE /api/links/:slug` — manage shortcuts.
- `GET /:slug` on the **server** (not the client) is the actual redirect: it looks up the slug, bumps a click counter, and issues a `302` to the destination. In a real deployment, internal DNS would point the bare hostname `go` at this service so `go/oncall` resolves directly — the client app is just the management UI, not the redirector.
- If a slug doesn't exist, the server redirects to the client's `/not-found?slug=...` page, which offers a one-click path to create it (prefills the form).

## Running it

Requires Node 18+. Two terminals:

```bash
cd server
npm install
npm run dev
```

```bash
cd client
npm install
npm run dev
```

- Server runs on `http://localhost:4000` (SQLite file created at `server/data/golinks.db`).
- Client runs on `http://localhost:5173` and proxies `/api/*` to the server (see `client/vite.config.ts`).
- Visit `http://localhost:5173` to manage links, or `http://localhost:4000/<slug>` to actually follow a shortcut.

No `.env` needed for local dev. If you run the server on a different port/host, set `VITE_BACKEND_ORIGIN` for the client and `FRONTEND_URL` for the server so the not-found redirect points at the right place.

## Assumptions

- Single shared namespace, no ownership/teams — anyone can create, view, or delete any shortcut. A real internal tool would likely add "who owns this" and restrict edits/deletes to the owner (or an admin).
- No auth. This is explicitly out of scope per the prompt; in practice this would sit behind SSO and probably wouldn't need its own login.
- Slugs are case-insensitive, lowercase-normalized, `[a-z0-9-]` only, and a short reserved list (`api`, `health`, etc.) is blocked so it can never collide with a route the service needs for itself.
- Destination must be a valid absolute `http(s)` URL — no relative paths or other schemes.
- Redirects are `302`, not `301`, on purpose: a `301` would get cached by browsers, so if someone edited or deleted a link, users could keep bouncing to the old destination.

## Tradeoffs I made given the time box

- **SQLite over Postgres/etc.** — zero setup, real persistence, easy to inspect. Would not survive multi-instance deployment (would need Postgres/Redis) but that's premature for a first iteration.
- **No editing existing links** — you can create and delete, but not update a destination in place. Given more time this is probably the single most valuable next feature (an owner needs to be able to fix/redirect a link without losing its click history).
- **No tests** — I prioritized a correct, well-validated API and a working UI over test coverage given the time box. I'd add integration tests for the routes (creation/validation/conflict/redirect/delete) first, since that's where regressions would actually hurt.
- **Minimal observability** — structured one-line JSON request logs (method, path, status, duration, request ID returned via `X-Request-Id`) rather than a real metrics/tracing stack. Enough to debug locally; a real deployment would want this shipped to a log aggregator plus basic counters (links created, redirects served, 404 rate).
- **Search is a naive `LIKE` query** — fine at this scale, wouldn't scale to a huge link corpus without an index/search service.
- **No pagination** on the link list — acceptable for an internal tool with hundreds of links, not thousands.

## What I'd do next with another day

1. Edit-in-place for existing links (with an audit trail of who changed what, when).
2. Ownership: track a creator, let people see "my links," restrict delete to owner/admin.
3. Integration tests for the API (the validation/conflict/redirect paths are exactly the kind of thing that quietly breaks).
4. A tiny analytics view per link (clicks over time, last visited) — the data's already being captured, just not surfaced.
5. Bulk import (paste a CSV of slug/URL pairs) since teams migrating off a wiki page of links would want that.
