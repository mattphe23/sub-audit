# SubCert Tracker

Subcontractor insurance certificate (COI) compliance tool for contractors. Track WC and GL coverage, collect certificates via secure upload links, and export records for workers' comp audit defense.

**The active application lives in [`subcert-tracker/`](subcert-tracker/).**

## Quick start

```bash
cd subcert-tracker
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Supabase setup (required)

1. Create a project at [supabase.com](https://supabase.com)
2. Run `subcert-tracker/supabase/schema.sql` in the SQL editor
3. Create a Storage bucket named `coi-documents` (private)
4. Enable Email auth under Authentication → Providers
5. Add your Supabase URL, anon key, and service role key to `subcert-tracker/.env.local`

See [`subcert-tracker/README.md`](subcert-tracker/README.md) for full documentation.

## Repository structure

```
.
├── subcert-tracker/     # Active app (Next.js + Supabase)
├── archive/             # Archived legacy scaffold docs
└── README.md            # This file
```

## Tech stack

- **Framework:** Next.js (App Router) + TypeScript
- **UI:** Tailwind CSS + shadcn/ui
- **Backend:** Supabase (auth, PostgreSQL, file storage)

## Legacy code

An earlier Express + Vite + Prisma scaffold ("sub-audit") was removed from this repo. See [`archive/legacy-sub-audit/`](archive/legacy-sub-audit/) for context. Old code is still available in git history.

## License

MIT
