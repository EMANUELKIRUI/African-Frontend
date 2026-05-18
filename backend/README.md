# SokoLink Backend

NestJS backend foundation for the SokoLink African super app marketplace platform.

## Local Setup

1. Copy `.env.example` to `.env` and replace the JWT secrets.
2. Install dependencies:

```bash
npm install
```

3. Start PostgreSQL and Redis:

```bash
docker compose up postgres redis
```

4. Run Prisma migration and generate client:

```bash
npm run prisma:generate
npm run prisma:migrate
```

5. Start the API:

```bash
npm run start:dev
```

Swagger docs are available at:

```txt
http://localhost:4000/docs
```

Run the full container stack with:

```bash
docker compose up --build
```

The API container overrides `DATABASE_URL` and `REDIS_URL` to use Docker service hostnames.

## API Prefix

```txt
/api/v1
```

## Core Modules

- Auth
- Users
- Sellers
- Companies
- Admin
- Marketplace
- Messaging
- TikTok-style video feed
- Payments, wallet, M-PESA, escrow
- Hotels and bookings
- Prisma
- Redis
- Common validation, guards, filters, decorators

## Planning Docs

- `docs/architecture-plan.md`
- `docs/folder-structure.md`
- `docs/marketplace-messaging-video.md`
- `docs/payments-hotels.md`
