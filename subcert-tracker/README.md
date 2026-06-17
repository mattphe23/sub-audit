# SubCert Tracker

Internal MVP for contractors to track subcontractor insurance certificate compliance for workers' comp audit defense.

## Tech Stack

- **Next.js** (App Router) + TypeScript
- **Tailwind CSS** + shadcn/ui
- **Supabase** — auth, PostgreSQL database, file storage

## Features

- Create and manage subcontractors
- Generate unique COI upload request links
- Public document upload (no login required)
- Store COI files in Supabase Storage
- Manually enter WC/GL coverage details from certificates
- Track compliance status (9 statuses)
- Dashboard with compliance overview
- Document review workflow
- CSV audit export

## Getting Started

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a project
2. Run the SQL in `supabase/schema.sql` in the SQL editor
3. Create a Storage bucket named `coi-documents` (private)
4. Enable Email auth in Authentication → Providers

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill in your Supabase URL, anon key, and service role key.

### 3. Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Pages

| Route | Description |
|-------|-------------|
| `/dashboard` | Compliance overview and stats |
| `/subcontractors` | List all subcontractors |
| `/subcontractors/new` | Add subcontractor form |
| `/subcontractors/[id]` | Detail, requests, coverage |
| `/upload/[token]` | Public COI upload (no auth) |
| `/documents/review` | Review uploaded documents |
| `/audit-export` | Preview and CSV export |

## Compliance Statuses

- Not Requested
- Requested
- Submitted
- Compliant
- Expiring Soon
- Expired
- Missing WC
- Missing GL
- Review Needed

## Email

Email sending is stubbed (logs to console). Set `RESEND_API_KEY` when ready to wire up Resend.

## License

MIT
