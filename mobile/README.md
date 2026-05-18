# SokoLink Mobile

Flutter mobile frontend for the SokoLink African marketplace platform.

## Backend Mapping

The app is organized around the backend modules already created:

- Auth: `/api/v1/auth/register`, `/api/v1/auth/login`, `/api/v1/auth/refresh`
- Marketplace: `/api/v1/marketplace/products`, `/categories`, `/wishlist`
- Hotels: `/api/v1/hotels`, `/bookings`, room availability
- Video feed: `/api/v1/videos/feed`, `/trending`, interactions, livestreams
- Chat: `/api/v1/messaging` plus Socket.IO namespace `/messaging`
- Payments: `/api/v1/payments/wallet`, `/transactions`, `/mpesa/stk-push`, `/escrow`

## Run

Install Flutter, then run:

```bash
cd mobile
flutter create . --platforms=android,ios
flutter pub get
flutter run --dart-define=API_BASE_URL=http://localhost:4000/api/v1
```

For Android emulator talking to a host-machine backend, use:

```bash
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:4000/api/v1
```
