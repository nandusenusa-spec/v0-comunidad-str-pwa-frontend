# Contributing Guide

## V0 frontend vs backend (who owns what)

This repo splits **presentation (V0)** from **data, auth, and integrations (backend)**. The glue is a **stable contract**: UI calls Server Actions, `fetch` to `app/api/*`, or the Supabase browser client only where RLS allows—never embed secrets or service-role logic in the client.

| Area | Owner | Paths (primary) |
|------|--------|------------------|
| **V0 — UI** | Design / V0 exports | `components/**`, `components.json`, `app/globals.css`, `styles/**`, presentational pieces under `app/**/page.tsx` (layout, empty states, styling) |
| **Backend** | App / API maintainers | `app/api/**`, `lib/**`, `middleware.ts`, `app/auth/**`, `hooks/**` (when they call APIs or auth), `scripts/**`, `env.example`, `next.config.mjs` (env wiring) |

**V0 should not edit:** `middleware.ts`, `app/api/**`, `lib/supabase/server.ts`, `lib/supabase/service.ts`, `scripts/**`, root env files, or anything that stores secrets.

**Backend should avoid drive-by changes to:** global design tokens and layout shells without coordinating (prefer small, reviewable PRs).

**Shared zone (`app/**`, pages):** Layout and JSX structure lean V0; **loading real data** (Supabase server client, Server Actions, route handlers) is backend-led. If a page needs new data, add or extend a typed helper in `lib/` or a Server Action and keep the page thin.

## Branching

- `main`: integration branch (stable target for PRs).
- **V0 / design:** `v0/ui`, `v0/*`, or feature branches off `main` that touch mostly `components/**` and styles.
- **Backend / product:** `feat/*`, `fix/*`, `chore/*`.

Merge V0 work via PR into `main`; resolve conflicts in shared files with the rules above.

## Required flow

1. Create a branch from `main`.
2. Open a Pull Request to `main`.
3. Wait for CI checks (`Typecheck`, `Build`).
4. Request review (see `CODEOWNERS` for path owners).
5. Merge only after approval.

## PR quality gates

- Keep PRs focused and small.
- Include a clear test plan.
- Do not include secrets in commits.
- Keep API contracts typed (`lib/types.ts` or colocated types).

## Ownership

- `CODEOWNERS` defines required reviewers by path.
- Update `.github/CODEOWNERS` when you add a dedicated V0 GitHub user or team.
