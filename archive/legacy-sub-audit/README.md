# Archived: legacy sub-audit scaffold

This folder preserves documentation from an earlier repository direction that is **no longer active**.

## What was removed

The following legacy stack was removed from the repo root to avoid duplicate app architectures:

- `client/` — React + Vite frontend
- `server/` — Express API + Prisma ORM
- `shared/` — shared TypeScript types
- Root `.env.example` — PostgreSQL, JWT, Stripe configuration

That scaffold targeted a subscription auditing product ("sub-audit"), not SubCert Tracker.

## Active application

The only supported app is **SubCert Tracker** in [`subcert-tracker/`](../../subcert-tracker/):

- Next.js (App Router)
- Supabase (auth, database, storage)

See the [root README](../../README.md) for setup instructions.

## Recovering old code

The removed files remain available in git history prior to the repo cleanup commit.
