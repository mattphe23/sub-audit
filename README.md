# sub-audit

A subscription auditing tool to track, categorize, and optimize recurring expenses.

## Overview

Sub-Audit helps businesses and individuals identify, track, and optimize their subscription and recurring expenses. Connect your bank/credit card data, auto-categorize subscriptions, surface redundant or unused services, and get actionable cost-saving insights.

## Features

- **Subscription Detection** — Auto-detect recurring charges from transaction history
- **Categorization** — Tag subscriptions by type (SaaS, media, infrastructure, etc.)
- **Renewal Alerts** — Get notified before renewals hit
- **Cost Analysis** — Monthly/annual spend breakdowns with trend charts
- **Optimization Suggestions** — Flag unused, redundant, or overpriced subscriptions
- **Team Management** — Track per-user or per-department subscription ownership

## Tech Stack

- **Frontend:** React + TypeScript + Vite
- **Backend:** Node.js + Express
- **Database:** PostgreSQL (via Prisma ORM)
- **Auth:** JWT + refresh tokens
- **Payments:** Stripe
- **Deployment:** Railway

## Getting Started

### Prerequisites

- Node.js >= 18
- PostgreSQL >= 14
- npm or yarn

### Installation

```bash
# Clone the repo
git clone https://github.com/mattphe23/sub-audit.git
cd sub-audit

# Install dependencies
npm install

# Copy env vars
cp .env.example .env
# Fill in your values in .env

# Run database migrations
npm run db:migrate

# Start development server
npm run dev
```

### Environment Variables

See `.env.example` for all required variables.

## Project Structure

```
sub-audit/
├── client/          # React frontend (Vite + TypeScript)
├── server/          # Express backend
│   ├── routes/      # API route handlers
│   ├── services/    # Business logic
│   ├── middleware/  # Auth, error handling, etc.
│   └── prisma/      # Database schema & migrations
├── shared/          # Shared types/utils between client & server
└── docs/            # Architecture docs
```

## Contributing

PRs welcome. Please open an issue first to discuss significant changes.

## License

MIT
