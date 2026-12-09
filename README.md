# Meridian Transit — Transport Booking, Fleet Dispatch & Charter Quote Platform

Meridian Transit is a full-stack Transport Booking, Fleet Dispatch, and Charter Quote Platform built with Next.js 15 (App Router), TypeScript, Tailwind CSS, Prisma ORM, and SQLite.

## Core Capabilities

- **Live Route & Schedule Search**: Search intercity corridors, express coach schedules, seat inventory, and dynamic fares with tabular-numeral precision.
- **Charter & Group Quote Engine**: Server-verified fare, seat, charter subtotal, corporate/promo discount, tax, cancellation fee, and dispatcher commission calculations.
- **5-Role RBAC & Corridor Scoping**:
  - `OWNER` (Mobility Director): Global revenue, fleet utilization, tax/cancellation/discount cap rules, dispatcher commission rules, payout/escrow records, security audit logs, and `DEV_OUTBOX`.
  - `ADMIN` (Transit Ops): Hub/corridor moderation, carrier/vehicle onboarding, user provisioning, refund/delay disputes, and support ticket resolution.
  - `MANAGER` (Regional Hub Manager): Corridor revenue targets, on-time dispatch velocity, dispatcher leaderboard, and custom charter discount / route-override approvals.
  - `DISPATCHER` (Charter Advisor): Assigned charter/group requests, active booking & dispatch pipeline, driver/vehicle check-in logger, quote builder, and follow-up tasks.
  - `CLIENT` (Passenger / Corporate Client): Upcoming & past transport bookings, boarding passes/itineraries, shared charter quotes, sandbox booking payment/acceptance, trip milestones, and support requests.
- **Security & Authentication**: `scrypt` password hashing with per-user salts, DB-backed HTTP-only JWT sessions with expiration & revocation, sliding-window rate limiting, Zod schema validation, and persistent `DEV_OUTBOX` email delivery logging.

## Quick Start

```bash
npm install
npx prisma db push
npm run db:seed
npm run dev
```

## Verification

```bash
npm run typecheck
npm test
npm run build
```
