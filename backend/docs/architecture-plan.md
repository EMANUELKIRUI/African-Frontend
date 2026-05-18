# SokoLink Platform Architecture Plan

## 1. System Architecture

SokoLink starts as a modular monolith with clear module boundaries and tenant-scoped data. This keeps the first release practical while preserving a path to split high-throughput domains into services later.

Core layers:

- Flutter mobile app for customers, sellers, hotel operators, service providers, and business accounts.
- React admin dashboard for moderation, payments, fraud operations, support, and analytics.
- NestJS API gateway/backend exposing REST APIs and Socket.IO gateways.
- PostgreSQL as the system of record through Prisma ORM.
- Redis for Socket.IO scaling, presence, caching, rate limits, queues, and ephemeral state.
- AWS S3 for images, documents, voice notes, and general media.
- Cloudflare Stream for short videos and livestream playback.
- M-PESA Daraja for STK push, wallet top-ups, escrow settlement, booking payments, and withdrawals.
- Notification providers for push, email, SMS, and in-app notifications.

Tenancy model:

- Every major business record carries `tenantId`.
- Tenant defaults include country, currency, status, and market slug.
- Cross-tenant access is blocked at service/query boundaries.
- Admin APIs operate within the authenticated user tenant unless a future super-admin route explicitly selects a tenant.

## 2. Database Schema

The current Prisma schema covers the backend foundation plus early marketplace, messaging, and video primitives:

- Tenancy: `Tenant`.
- Identity: `User`, `Session`, `Role`, `AccountStatus`.
- Business profiles: `Seller`, `Company`, `CompanyUser`, `VerificationStatus`.
- Governance: `AuditLog`.
- Marketplace: `Category`, `Product`, `ProductMedia`, `Wishlist`, `ProductReview`.
- Messaging: `Conversation`, `ConversationMember`, `Message`, `MessageReadReceipt`.
- Video commerce: `ShortVideo`, `VideoInteraction`, `Follow`, `Livestream`, `LivestreamProduct`.

Upcoming schema groups:

- Payments: wallets, ledger entries, M-PESA requests, escrow accounts, withdrawals, refunds, fraud signals.
- Hotels: hotels, rooms, room inventory, availability calendars, rate plans, bookings, promotions, policies.
- Rentals: houses, cars, event spaces, availability windows, bookings, deposits, inspections.
- Services: service listings, provider schedules, quotes, jobs, milestones, disputes.
- Notifications: notification templates, deliveries, device tokens, preferences.

## 3. API Structure

Base prefix:

```txt
/api/v1
```

Current foundations:

```txt
GET    /health
POST   /auth/register
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout
GET    /users/me
PATCH  /users/me
POST   /sellers/me
GET    /sellers/me
POST   /companies
GET    /companies/me
GET    /admin/dashboard
GET    /admin/users
GET    /admin/sellers
GET    /admin/companies
PATCH  /admin/users/:id/status
PATCH  /admin/sellers/:id/verification
PATCH  /admin/companies/:id/verification
```

Design rules:

- REST for durable resources and mobile-friendly CRUD.
- Socket.IO gateways for chat, presence, typing, read receipts, calls, livestream events, and real-time order/payment updates.
- Swagger documents every public REST route at `/docs`.
- DTO validation uses `class-validator` with whitelist and forbidden unknown fields.

## 4. Folder Structure

The backend uses feature modules under `src/modules`, shared platform adapters under `src/prisma`, `src/redis`, `src/realtime`, and cross-cutting concerns under `src/common`.

Detailed structure is maintained in `docs/folder-structure.md`.

## 5. Development Phases

Phase 1: Backend foundation

- NestJS, PostgreSQL, Prisma, Redis, Docker, JWT auth, refresh sessions, RBAC, tenants, users, sellers, companies, admin, validation, error handling, Swagger, seed data.

Phase 2: Marketplace

- Product CRUD, categories, media, seller profiles, search, wishlist, reviews, featured listings, filtering, pagination, recommendation hooks.

Phase 3: Messaging and notifications

- Private/group chat, voice notes, read receipts, typing, online status, push notifications, Redis adapter, file uploads, moderation.

Phase 4: Video commerce

- Short video feed, creator follows, likes/comments/shares, Cloudflare Stream, trending, AI recommendation events, livestream selling.

Phase 5: Payments and wallet

- M-PESA STK push, webhook verification, wallet ledger, escrow, withdrawals, refunds, fraud controls, reconciliation.

Phase 6: Booking verticals

- Hotels, house rentals, event spaces, cars, services, calendars, pricing, availability checks, booking lifecycle, cancellation policies.

Phase 7: Admin dashboard and analytics

- Moderation, seller verification, payment monitoring, fraud review, reports, user support, business intelligence.

Phase 8: Scale-out and hardening

- Queues, observability, service extraction, data archiving, load tests, disaster recovery, security audits.

## 6. Deployment Strategy

Local:

- Docker Compose for PostgreSQL and Redis.
- NestJS app runs locally with `.env`, Prisma migrations, and Swagger.

Staging:

- Dockerized API.
- Managed PostgreSQL and Redis.
- S3-compatible media bucket.
- Separate Daraja sandbox credentials.
- Seeded non-production tenants.

Production:

- API containers behind Nginx or a managed load balancer.
- Managed PostgreSQL with backups, PITR, read replicas for analytics, and private networking.
- Managed Redis with persistence where needed.
- S3 media bucket with private uploads and signed URLs.
- Cloudflare Stream for adaptive video delivery.
- CI/CD runs lint, build, migrations, container build, vulnerability checks, and deployment gates.
- Render or Railway can host early production; later move high-load workloads to ECS/EKS/Fargate or equivalent.

## 7. Security Plan

- JWT access tokens with short TTL and refresh-token rotation stored as Argon2 hashes.
- Strong production secret validation.
- RBAC with `CUSTOMER`, `SELLER`, `COMPANY_ADMIN`, `ADMIN`, and `SUPER_ADMIN`.
- Tenant isolation on all data access.
- Helmet and allowlisted CORS.
- Request DTO validation and unknown-field rejection.
- Audit logs for sensitive account, seller, company, payment, and admin actions.
- M-PESA webhook signature/source validation and idempotent callbacks.
- Wallet ledger must be append-only; balances are derived or updated transactionally.
- Escrow release requires explicit state transitions and dispute controls.
- Media uploads use signed URLs, file-type checks, size limits, malware scanning, and private bucket defaults.
- Admin routes require MFA in production once dashboard auth is introduced.

## 8. Microservices Plan

Start as a modular monolith. Extract services only when volume, team ownership, or resilience requirements justify it.

Likely extraction order:

- Realtime service: Socket.IO, presence, calls, livestream room events.
- Media service: uploads, transcoding, S3, Cloudflare Stream.
- Payments service: M-PESA, wallets, escrow, withdrawals, reconciliation.
- Recommendations service: ranking, personalization, embeddings, feed experiments.
- Notifications service: push, SMS, email, in-app delivery.
- Search service: product/service/hotel indexing and faceted search.
- Booking service: availability, reservations, pricing, cancellation rules.
- Admin/Trust service: moderation, fraud, verification, disputes.

Integration approach:

- Each service owns its database tables once extracted.
- Events publish through Redis Streams initially, then Kafka/NATS/SNS-SQS when scale requires.
- Public clients keep using versioned API contracts through an API gateway.
- Internal calls use signed service tokens and strict network policies.
