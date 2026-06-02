# ♻️ WasteCollect

A full-stack waste collection management platform built with **Next.js 14**, **MongoDB**, and **NextAuth.js**.

## Quick Start

```bash
npm install
cp .env.local.example .env.local
# Edit .env.local with your MongoDB URI and secret
npx tsx src/lib/seed.ts   # creates admin account
npm run dev
```

Open http://localhost:3000

## Default Admin Login
```
Email:    admin@wastecollect.ng
Password: Admin@1234
```

## Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Database:** MongoDB with Mongoose
- **Auth:** NextAuth.js (JWT sessions)
- **Styling:** Tailwind CSS
- **Language:** TypeScript

## Roles
- **Client** — requests waste pickups, makes payments, gets receipts
- **PSP Agent** — accepts & completes pickups within their LGA
- **Admin** — full platform visibility, user management, analytics

See `DOCUMENTATION.md` for the full API reference, deployment guide, and extension ideas.
