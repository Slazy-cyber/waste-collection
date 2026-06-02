# WasteCollect — Full Project Documentation

**Version:** 1.0.0  
**Stack:** Next.js 14 (App Router) · MongoDB (Mongoose) · NextAuth.js · TypeScript · Tailwind CSS  
**Description:** A waste collection platform where clients schedule pickups, PSP agents serve their local government area, and admins supervise everything.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [System Architecture](#2-system-architecture)
3. [Getting Started](#3-getting-started)
4. [Environment Variables](#4-environment-variables)
5. [Database Models](#5-database-models)
6. [API Reference](#6-api-reference)
7. [User Roles & Permissions](#7-user-roles--permissions)
8. [Frontend Pages](#8-frontend-pages)
9. [Workflow Diagrams](#9-workflow-diagrams)
10. [Deployment Guide](#10-deployment-guide)
11. [Extending the Project](#11-extending-the-project)

---

## 1. Project Overview

WasteCollect is a three-sided platform that connects:

| Actor | Description |
|-------|-------------|
| **Client** | Household or business that needs waste collected |
| **PSP Agent** | Private Sector Participant — licensed waste collector |
| **Admin** | Platform supervisor with full visibility |

### Core Rules (from your design spec)
- PSP agents sign up with **email/password** under a specific Local Government Area (LGA)
- Clients also register under their LGA
- When a client requests a pickup, **only PSP agents in the same LGA** see and can accept the job
- Clients make payment after successful pickup completion
- A **digital receipt** is auto-generated after every successful payment
- Admin can view trip counts per PSP per month, manage users, and see all activity

---

## 2. System Architecture

```
waste-collection/
├── src/
│   ├── app/
│   │   ├── (auth)/              # Login & Register pages (grouped route)
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/route.ts   # NextAuth handler
│   │   │   │   └── register/route.ts        # User registration
│   │   │   ├── pickups/
│   │   │   │   ├── route.ts                 # GET list, POST create
│   │   │   │   └── [id]/route.ts            # GET, PATCH single pickup
│   │   │   ├── payments/
│   │   │   │   ├── route.ts                 # GET list, POST pay
│   │   │   │   └── [id]/receipt/route.ts    # Receipt HTML
│   │   │   └── admin/
│   │   │       ├── stats/route.ts           # Admin overview stats
│   │   │       └── users/route.ts           # User management
│   │   ├── dashboard/
│   │   │   ├── layout.tsx                   # Shared sidebar nav
│   │   │   ├── admin/                       # Admin pages
│   │   │   ├── client/                      # Client pages
│   │   │   └── psp/                         # PSP pages
│   │   ├── layout.tsx                       # Root layout
│   │   ├── page.tsx                         # Landing page
│   │   ├── globals.css
│   │   └── providers.tsx                    # SessionProvider wrapper
│   ├── lib/
│   │   ├── db.ts                            # MongoDB connection
│   │   ├── auth.ts                          # NextAuth config
│   │   ├── utils.ts                         # Helpers, constants
│   │   └── seed.ts                          # Admin seed script
│   └── models/
│       ├── User.ts                          # User model
│       ├── Pickup.ts                        # Pickup model
│       └── Payment.ts                       # Payment model
├── .env.local.example
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## 3. Getting Started

### Prerequisites
- Node.js v18 or later
- MongoDB (local or Atlas)
- npm or yarn

### Installation

```bash
# 1. Clone or copy the project
cd waste-collection

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.local.example .env.local
# Then edit .env.local with your values (see Section 4)

# 4. Seed the admin account
npx tsx src/lib/seed.ts

# 5. Start the development server
npm run dev
```

Open http://localhost:3000 in your browser.

### Default Admin Credentials (after seeding)
```
Email:    admin@wastecollect.ng
Password: Admin@1234
```
> ⚠️ Change this password immediately after first login.

---

## 4. Environment Variables

Create a `.env.local` file in the root with these variables:

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/waste-collection` |
| `NEXTAUTH_SECRET` | Random secret for JWT signing | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Full URL of the app | `http://localhost:3000` |

### Generating a Secret

```bash
openssl rand -base64 32
# or
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## 5. Database Models

### User Model (`src/models/User.ts`)

Handles all three roles: `client`, `psp`, and `admin`.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | String | ✅ | Full name |
| `email` | String | ✅ | Unique, lowercase |
| `password` | String | ✅ | Bcrypt hashed (12 rounds) |
| `role` | Enum | ✅ | `client`, `psp`, or `admin` |
| `localGovernment` | String | ✅ | LGA name — used for matching |
| `phone` | String | ❌ | Contact number |
| `address` | String | ❌ | Physical address |
| `isActive` | Boolean | — | Default `true`. Admin can deactivate |
| `createdAt` | Date | — | Auto |
| `updatedAt` | Date | — | Auto |

**Key behaviors:**
- Password is automatically hashed via pre-save hook
- `toJSON()` removes password from all outputs
- `comparePassword(candidate)` method for login verification

---

### Pickup Model (`src/models/Pickup.ts`)

Represents a single waste collection request.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `client` | ObjectId → User | ✅ | The requesting client |
| `psp` | ObjectId → User | ❌ | Assigned PSP (null until accepted) |
| `localGovernment` | String | ✅ | Copied from client at creation |
| `address` | String | ✅ | Pickup location |
| `scheduledDate` | Date | ❌ | Optional preferred time |
| `status` | Enum | — | See states below |
| `wasteType` | Enum | — | `general`, `recyclable`, `hazardous`, `bulky` |
| `notes` | String | ❌ | Extra instructions for PSP |
| `completedAt` | Date | ❌ | Set when status → `completed` |

**Pickup Status States:**

```
pending → accepted → in_progress → completed
    ↓          ↓
cancelled   cancelled
```

| Status | Who can set it |
|--------|----------------|
| `pending` | System (on creation) |
| `accepted` | PSP (same LGA only) |
| `in_progress` | PSP (assigned to this pickup) |
| `completed` | PSP (assigned to this pickup) |
| `cancelled` | Client (only from `pending` or `accepted`) |

---

### Payment Model (`src/models/Payment.ts`)

Created when a client pays for a completed pickup.

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `pickup` | ObjectId → Pickup | ✅ | The completed pickup being paid for |
| `client` | ObjectId → User | ✅ | Who paid |
| `psp` | ObjectId → User | ✅ | Who receives the money |
| `amount` | Number | ✅ | In Naira (default: ₦1,500) |
| `status` | Enum | — | `pending`, `successful`, `failed`, `refunded` |
| `reference` | String | ✅ | Unique payment reference (WC-{timestamp}-{random}) |
| `receiptNumber` | String | ✅ | Unique receipt number (RCP-YYYYMM-{random}) |
| `localGovernment` | String | ✅ | Copied from pickup |
| `paidAt` | Date | ❌ | Timestamp of successful payment |

---

## 6. API Reference

### Authentication

All protected endpoints require an active NextAuth session (JWT cookie).

#### `POST /api/auth/register`
Register a new client or PSP agent.

**Request Body:**
```json
{
  "name": "Emeka Johnson",
  "email": "emeka@example.com",
  "password": "securepassword",
  "role": "client",
  "localGovernment": "Ibadan North",
  "phone": "08012345678",
  "address": "12 Agodi Road"
}
```

**Responses:**
- `201` — Account created
- `409` — Email already registered
- `400` — Validation error

---

#### `POST /api/auth/signin` (NextAuth)
Handled by NextAuth. Send credentials:
```json
{ "email": "...", "password": "..." }
```

---

### Pickups

#### `GET /api/pickups`
Returns pickups filtered by the caller's role.

| Role | Returns |
|------|---------|
| `client` | Their own pickups |
| `psp` | Pending pickups in their LGA + their own accepted/active pickups |
| `admin` | All pickups (optionally filter by `?lga=`) |

**Query Params:** `status`, `page`, `limit`, `lga` (admin only)

**Response:**
```json
{
  "pickups": [...],
  "total": 42,
  "page": 1,
  "pages": 5
}
```

---

#### `POST /api/pickups`
Clients only. Create a new pickup request.

**Request Body:**
```json
{
  "address": "14 Ring Road, Ibadan",
  "wasteType": "general",
  "scheduledDate": "2025-09-20T08:00:00Z",
  "notes": "Large black bags at gate"
}
```

---

#### `GET /api/pickups/:id`
Get a single pickup with populated client and PSP details.

---

#### `PATCH /api/pickups/:id`
Update pickup status. Payload depends on the action:

**PSP accepts a pickup:**
```json
{ "action": "accept" }
```

**PSP starts/completes:**
```json
{ "status": "in_progress" }
// or
{ "status": "completed" }
```

**Client cancels:**
```json
{ "action": "cancel" }
```

**Admin force-sets any status:**
```json
{ "status": "cancelled" }
```

---

### Payments

#### `GET /api/payments`
Returns payments filtered by the caller's role.

| Role | Returns |
|------|---------|
| `client` | Their own payments |
| `psp` | Payments where they're the service provider |
| `admin` | All payments (filter by `?lga=`) |

---

#### `POST /api/payments`
Clients only. Pay for a completed pickup.

**Request Body:**
```json
{ "pickupId": "64abc..." }
```

**Validations:**
- Pickup must be `completed`
- Caller must be the pickup's client
- No existing successful payment for this pickup

**Response includes** the full payment object with `receiptNumber`.

---

#### `GET /api/payments/:id/receipt`
Returns an HTML receipt page (print-friendly). Opens in new tab.

**Access:** Client (their own receipts), PSP (their trip receipts), Admin (all).

---

### Admin

#### `GET /api/admin/stats`
Admin only. Returns platform overview + PSP leaderboard for the month.

**Query Params:** `?month=2025-09` · `?lga=Ibadan North`

**Response:**
```json
{
  "overview": {
    "totalClients": 120,
    "totalPSPs": 15,
    "totalPickups": 340,
    "pendingPickups": 12,
    "completedPickups": 310,
    "totalRevenue": 465000
  },
  "pspTrips": [
    { "name": "Biodun Waste Services", "trips": 28, "localGovernment": "Ibadan North" },
    ...
  ],
  "recentPickups": [...]
}
```

---

#### `GET /api/admin/users`
Admin only. List users.  
**Query Params:** `?role=psp` · `?lga=Ibadan North`

---

#### `PATCH /api/admin/users`
Admin only. Activate or deactivate a user account.

```json
{ "userId": "64abc...", "isActive": false }
```

---

## 7. User Roles & Permissions

| Action | Client | PSP | Admin |
|--------|--------|-----|-------|
| Register | ✅ | ✅ | Seed only |
| Request pickup | ✅ | ❌ | ❌ |
| View own pickups | ✅ | — | ✅ |
| View LGA pickups | ❌ | ✅ | ✅ |
| Accept pickup | ❌ | ✅ (same LGA) | ❌ |
| Mark in_progress/completed | ❌ | ✅ (own) | ✅ |
| Cancel pickup | ✅ (own, early stages) | ❌ | ✅ |
| Make payment | ✅ | ❌ | ❌ |
| View own payments | ✅ | ✅ | ✅ |
| View all payments | ❌ | ❌ | ✅ |
| View receipt | ✅ (own) | ✅ (own) | ✅ |
| View admin stats | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |

---

## 8. Frontend Pages

### Public Pages
| URL | Description |
|-----|-------------|
| `/` | Landing page with features overview |
| `/login` | Sign in page |
| `/register` | Registration (client or PSP) |

### Client Dashboard
| URL | Description |
|-----|-------------|
| `/dashboard/client` | Overview: stats + recent pickups |
| `/dashboard/client/pickups` | All pickups list with Pay & Cancel actions |
| `/dashboard/client/pickups/new` | Schedule a new pickup request |
| `/dashboard/client/payments` | Payment history with receipt links |

### PSP Dashboard
| URL | Description |
|-----|-------------|
| `/dashboard/psp` | Overview: available jobs, my trips, earnings |
| `/dashboard/psp/pickups` | Available pickups (accept) + My pickups (start/complete) |
| `/dashboard/psp/earnings` | Earnings history |

### Admin Dashboard
| URL | Description |
|-----|-------------|
| `/dashboard/admin` | Platform overview, PSP leaderboard, recent activity |
| `/dashboard/admin/pickups` | All pickups (filterable by status/LGA) |
| `/dashboard/admin/users` | User management (activate/deactivate) |
| `/dashboard/admin/payments` | Revenue report |

---

## 9. Workflow Diagrams

### Client Pickup Flow

```
Client registers → Selects LGA → Requests pickup
        ↓
    Pickup created (status: pending)
        ↓
    PSP in same LGA sees it → Accepts
        ↓
    Pickup: accepted → PSP starts → in_progress
        ↓
    PSP marks complete → completed
        ↓
    Client pays ₦1,500 → payment created
        ↓
    Receipt generated (print/download)
```

### LGA Matching Logic

```
Client (Ibadan North) requests pickup
    → Query: { status: "pending", localGovernment: "Ibadan North" }
    → Only PSP agents with localGovernment: "Ibadan North" see the job
    → PSP from Ibadan South-West CANNOT see or accept it
```

---

## 10. Deployment Guide

### Option A: Vercel (Recommended)

```bash
# 1. Push to GitHub
git init && git add . && git commit -m "initial"
git remote add origin https://github.com/yourname/waste-collection.git
git push -u origin main

# 2. Import in Vercel (vercel.com/new)
# 3. Add environment variables in Vercel dashboard:
#    MONGODB_URI, NEXTAUTH_SECRET, NEXTAUTH_URL

# 4. Deploy — Vercel auto-detects Next.js
```

### Option B: VPS (Ubuntu)

```bash
# Install Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2
sudo npm install -g pm2

# Clone and install
git clone https://github.com/yourname/waste-collection.git
cd waste-collection
npm install

# Set env vars
nano .env.local

# Seed admin
npx tsx src/lib/seed.ts

# Build
npm run build

# Start with PM2
pm2 start npm --name "wastecollect" -- start
pm2 save && pm2 startup

# Nginx reverse proxy (optional)
# Point nginx to localhost:3000
```

### MongoDB Atlas (Cloud DB)

1. Create a free cluster at https://cloud.mongodb.com
2. Create a database user
3. Whitelist your IP (or 0.0.0.0/0 for any IP)
4. Copy the connection string and set as `MONGODB_URI`

---

## 11. Extending the Project

### Add Payment Gateway (Paystack/Flutterwave)

Replace the simulated payment in `POST /api/payments/route.ts`:

```typescript
// Install: npm install @paystack/inline-js
// In the POST handler, before creating the Payment doc:

const paystackRes = await fetch("https://api.paystack.co/transaction/initialize", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    email: session.user.email,
    amount: PICKUP_FEE * 100, // Paystack uses kobo
    reference: generateReference(),
    callback_url: `${process.env.NEXTAUTH_URL}/dashboard/client/payments`,
  }),
});
```

### Add Push Notifications (when PSP accepts job)

Use Firebase Cloud Messaging or Pusher to notify the client in real-time when their pickup is accepted.

### Add PSP Rating System

Add a `rating` field to the Pickup model and let clients rate PSP agents after completion:
```typescript
rating: { type: Number, min: 1, max: 5 }
ratingComment: { type: String }
```

### Add Multiple LGA Support per Admin

Currently, admin sees all LGAs. To create LGA-specific admins:
1. Add `role: "lga_admin"` to the User model
2. Filter admin API routes by `session.user.localGovernment`

### Add SMS Notifications

Use Termii (Nigerian), Africa's Talking, or Twilio to send SMS when pickup status changes.

### Add Waste Category Pricing

Instead of flat ₦1,500, create a pricing table:
```typescript
const PRICING = {
  general: 1500,
  recyclable: 1000,
  hazardous: 3000,
  bulky: 5000,
};
```

---

## Security Notes

- All API routes check `getServerSession()` before doing anything
- Role-based checks are enforced server-side (not just on frontend)
- Passwords are hashed with bcrypt (12 rounds) — never stored in plain text
- MongoDB IDs are validated before use
- User input is validated with Zod schemas
- Inactive users cannot log in (checked in NextAuth `authorize`)

---

## Support

For questions about this codebase, refer to:
- Next.js Docs: https://nextjs.org/docs
- NextAuth Docs: https://next-auth.js.org
- Mongoose Docs: https://mongoosejs.com/docs
- MongoDB Atlas: https://cloud.mongodb.com
