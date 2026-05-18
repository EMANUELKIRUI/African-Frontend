# Payments and Hotel Booking Modules

## M-PESA, Wallet, and Escrow

Base path:

```txt
/api/v1/payments
```

Endpoints:

```txt
GET  /wallet
GET  /transactions
POST /mpesa/stk-push
POST /mpesa/callback
POST /mpesa/requests/:id/retry
POST /escrow
GET  /escrow
POST /escrow/:id/release
POST /withdrawals
GET  /withdrawals
```

Implemented foundations:

- Wallet creation per user/currency.
- Wallet transaction ledger with statuses and purposes.
- M-PESA STK push through Daraja, with mock acceptance when sandbox credentials are placeholders.
- Idempotent callback handling by `CheckoutRequestID`.
- Wallet top-up completion on successful callback.
- Retry tracking for pending STK requests.
- Escrow hold and buyer release flow.
- Withdrawal request tracking with wallet debit and fraud amount limit.

Production hardening still needed before real money movement:

- Daraja callback source/signature controls.
- Reconciliation worker against Safaricom transaction status APIs.
- Admin approval queue for withdrawals.
- Dispute and refund workflows for escrow.
- Rate limiting and device/IP fraud scoring.

## Hotel Booking

Base path:

```txt
/api/v1/hotels
```

Endpoints:

```txt
GET   /
POST  /
GET   /:id
POST  /:id/rooms
POST  /:id/reviews
POST  /:id/promotions
GET   /rooms/:roomId/availability
POST  /rooms/:roomId/availability
POST  /bookings
GET   /bookings/me
PATCH /bookings/:id/cancel
```

Implemented foundations:

- Hotel CRUD foundation for company/admin users.
- Room inventory with base price, images, amenities, and capacity.
- Availability calendar with per-day inventory, closures, and price overrides.
- Booking engine that checks overlapping bookings and daily inventory.
- Multi-night pricing with promotion support.
- Booking management for guests.
- Hotel reviews.

Bookings currently start as `PENDING_PAYMENT`. The payment module has `BOOKING` ledger purpose support, so the next integration step is to connect successful M-PESA booking payments to booking confirmation.
