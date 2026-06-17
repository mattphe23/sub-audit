# Architecture

## Overview

Sub-Audit is a monorepo containing a React frontend (`client/`) and an Express backend (`server/`), deployed together on Railway.

## System Design

```
┌─────────────┐      HTTPS       ┌──────────────────┐
│  React SPA  │ ───────────────► │  Express Server  │
│  (Vite)     │ ◄─────────────── │  (Node.js)       │
└─────────────┘   REST / JSON    └────────┬─────────┘
                                          │
                                    Prisma ORM
                                          │
                                 ┌────────▼─────────┐
                                 │   PostgreSQL DB  │
                                 └──────────────────┘
```

## Key Design Decisions

### Auth
- Short-lived JWT access tokens (15 min) + refresh token pattern
- Bcrypt password hashing (cost factor 12)
- Token is stored in Zustand in-memory store (no localStorage)

### Database
- PostgreSQL via Prisma ORM for type safety and migrations
- Soft deletes on Subscription records (`deletedAt` field)
- All IDs are CUIDs for collision-safe distributed generation

### API Design
- RESTful routes under `/api/`
- Zod validation on all request bodies
- Centralized error handler middleware
- Rate limiting on all `/api/` routes (100 req / 15 min)

### Frontend
- React Query for server state (5-min stale time, retry once)
- Zustand for client auth state
- React Router v6 for SPA routing
- Recharts for analytics visualizations

## Deployment (Railway)

- `server/` runs as a Railway service (Node.js)
- `client/` is built and served statically via Railway or Vite preview
- PostgreSQL provided as a Railway plugin
- Environment variables set in Railway dashboard

## Future Considerations

- Plaid integration for automatic transaction detection
- Renewal alert emails via Resend
- Per-seat team billing via Stripe
- CSV import for bulk subscription entry
