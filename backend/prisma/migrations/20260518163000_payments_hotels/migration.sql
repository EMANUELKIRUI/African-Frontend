CREATE TYPE "PaymentProvider" AS ENUM ('MPESA', 'WALLET', 'ESCROW');
CREATE TYPE "PaymentPurpose" AS ENUM ('WALLET_TOP_UP', 'ESCROW', 'BOOKING', 'WITHDRAWAL');
CREATE TYPE "WalletTransactionType" AS ENUM ('CREDIT', 'DEBIT', 'HOLD', 'RELEASE', 'REFUND');
CREATE TYPE "WalletTransactionStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'REVERSED');
CREATE TYPE "MpesaRequestStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'EXPIRED', 'CANCELLED');
CREATE TYPE "EscrowStatus" AS ENUM ('HELD', 'RELEASED', 'REFUNDED', 'DISPUTED', 'CANCELLED');
CREATE TYPE "WithdrawalStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');
CREATE TYPE "HotelStatus" AS ENUM ('DRAFT', 'ACTIVE', 'SUSPENDED', 'ARCHIVED');
CREATE TYPE "RoomStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'MAINTENANCE');
CREATE TYPE "HotelBookingStatus" AS ENUM ('PENDING_PAYMENT', 'CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'EXPIRED');
CREATE TYPE "PromotionType" AS ENUM ('PERCENTAGE', 'FIXED_AMOUNT');

CREATE TABLE "wallets" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenantId" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'KES',
  "balance" DECIMAL(14,2) NOT NULL DEFAULT 0,
  "heldBalance" DECIMAL(14,2) NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "wallets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "wallet_transactions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenantId" UUID NOT NULL,
  "walletId" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "type" "WalletTransactionType" NOT NULL,
  "status" "WalletTransactionStatus" NOT NULL DEFAULT 'PENDING',
  "amount" DECIMAL(14,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'KES',
  "provider" "PaymentProvider" NOT NULL DEFAULT 'WALLET',
  "purpose" "PaymentPurpose",
  "reference" TEXT,
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "wallet_transactions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "mpesa_payment_requests" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenantId" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "walletTransactionId" UUID,
  "checkoutRequestId" TEXT,
  "merchantRequestId" TEXT,
  "phone" TEXT NOT NULL,
  "amount" DECIMAL(14,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'KES',
  "purpose" "PaymentPurpose" NOT NULL,
  "status" "MpesaRequestStatus" NOT NULL DEFAULT 'PENDING',
  "retryCount" INTEGER NOT NULL DEFAULT 0,
  "resultCode" TEXT,
  "resultDescription" TEXT,
  "rawRequest" JSONB,
  "rawCallback" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "mpesa_payment_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "escrow_transactions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenantId" UUID NOT NULL,
  "buyerId" UUID NOT NULL,
  "sellerId" UUID NOT NULL,
  "productId" UUID,
  "walletTransactionId" UUID,
  "amount" DECIMAL(14,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'KES',
  "status" "EscrowStatus" NOT NULL DEFAULT 'HELD',
  "releaseCode" TEXT,
  "releasedAt" TIMESTAMP(3),
  "refundedAt" TIMESTAMP(3),
  "disputedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "escrow_transactions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "withdrawal_requests" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenantId" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "walletId" UUID NOT NULL,
  "amount" DECIMAL(14,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'KES',
  "phone" TEXT NOT NULL,
  "provider" "PaymentProvider" NOT NULL DEFAULT 'MPESA',
  "status" "WithdrawalStatus" NOT NULL DEFAULT 'PENDING',
  "providerReference" TEXT,
  "failureReason" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "withdrawal_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "hotels" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenantId" UUID NOT NULL,
  "ownerId" UUID NOT NULL,
  "companyId" UUID,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "description" TEXT NOT NULL,
  "address" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "country" TEXT NOT NULL,
  "rating" DECIMAL(3,2) NOT NULL DEFAULT 0,
  "amenities" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "images" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "status" "HotelStatus" NOT NULL DEFAULT 'DRAFT',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "hotels_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "hotel_rooms" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "hotelId" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "capacity" INTEGER NOT NULL,
  "quantity" INTEGER NOT NULL,
  "basePrice" DECIMAL(14,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'KES',
  "amenities" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "images" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "status" "RoomStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "hotel_rooms_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "room_availability" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "roomId" UUID NOT NULL,
  "date" DATE NOT NULL,
  "availableRooms" INTEGER NOT NULL,
  "priceOverride" DECIMAL(14,2),
  "closed" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "room_availability_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "hotel_bookings" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "tenantId" UUID NOT NULL,
  "hotelId" UUID NOT NULL,
  "roomId" UUID NOT NULL,
  "guestId" UUID NOT NULL,
  "walletTransactionId" UUID,
  "checkIn" DATE NOT NULL,
  "checkOut" DATE NOT NULL,
  "nights" INTEGER NOT NULL,
  "rooms" INTEGER NOT NULL DEFAULT 1,
  "totalAmount" DECIMAL(14,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'KES',
  "status" "HotelBookingStatus" NOT NULL DEFAULT 'PENDING_PAYMENT',
  "contactName" TEXT NOT NULL,
  "contactPhone" TEXT NOT NULL,
  "promotionCode" TEXT,
  "specialRequests" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "hotel_bookings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "hotel_reviews" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "hotelId" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "rating" INTEGER NOT NULL,
  "comment" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "hotel_reviews_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "hotel_promotions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "hotelId" UUID NOT NULL,
  "code" TEXT NOT NULL,
  "type" "PromotionType" NOT NULL,
  "value" DECIMAL(14,2) NOT NULL,
  "startsAt" TIMESTAMP(3) NOT NULL,
  "endsAt" TIMESTAMP(3) NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "hotel_promotions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "wallets_userId_currency_key" ON "wallets"("userId", "currency");
CREATE INDEX "wallets_tenantId_userId_idx" ON "wallets"("tenantId", "userId");
CREATE INDEX "wallet_transactions_tenantId_userId_createdAt_idx" ON "wallet_transactions"("tenantId", "userId", "createdAt");
CREATE INDEX "wallet_transactions_walletId_status_createdAt_idx" ON "wallet_transactions"("walletId", "status", "createdAt");
CREATE UNIQUE INDEX "mpesa_payment_requests_walletTransactionId_key" ON "mpesa_payment_requests"("walletTransactionId");
CREATE UNIQUE INDEX "mpesa_payment_requests_checkoutRequestId_key" ON "mpesa_payment_requests"("checkoutRequestId");
CREATE INDEX "mpesa_payment_requests_tenantId_userId_status_createdAt_idx" ON "mpesa_payment_requests"("tenantId", "userId", "status", "createdAt");
CREATE INDEX "mpesa_payment_requests_checkoutRequestId_idx" ON "mpesa_payment_requests"("checkoutRequestId");
CREATE UNIQUE INDEX "escrow_transactions_walletTransactionId_key" ON "escrow_transactions"("walletTransactionId");
CREATE INDEX "escrow_transactions_tenantId_buyerId_status_createdAt_idx" ON "escrow_transactions"("tenantId", "buyerId", "status", "createdAt");
CREATE INDEX "escrow_transactions_tenantId_sellerId_status_createdAt_idx" ON "escrow_transactions"("tenantId", "sellerId", "status", "createdAt");
CREATE INDEX "withdrawal_requests_tenantId_userId_status_createdAt_idx" ON "withdrawal_requests"("tenantId", "userId", "status", "createdAt");
CREATE UNIQUE INDEX "hotels_tenantId_slug_key" ON "hotels"("tenantId", "slug");
CREATE INDEX "hotels_tenantId_city_status_idx" ON "hotels"("tenantId", "city", "status");
CREATE INDEX "hotel_rooms_hotelId_status_basePrice_idx" ON "hotel_rooms"("hotelId", "status", "basePrice");
CREATE UNIQUE INDEX "room_availability_roomId_date_key" ON "room_availability"("roomId", "date");
CREATE INDEX "room_availability_date_closed_idx" ON "room_availability"("date", "closed");
CREATE UNIQUE INDEX "hotel_bookings_walletTransactionId_key" ON "hotel_bookings"("walletTransactionId");
CREATE INDEX "hotel_bookings_tenantId_guestId_status_createdAt_idx" ON "hotel_bookings"("tenantId", "guestId", "status", "createdAt");
CREATE INDEX "hotel_bookings_roomId_checkIn_checkOut_idx" ON "hotel_bookings"("roomId", "checkIn", "checkOut");
CREATE UNIQUE INDEX "hotel_reviews_hotelId_userId_key" ON "hotel_reviews"("hotelId", "userId");
CREATE INDEX "hotel_reviews_hotelId_rating_idx" ON "hotel_reviews"("hotelId", "rating");
CREATE UNIQUE INDEX "hotel_promotions_hotelId_code_key" ON "hotel_promotions"("hotelId", "code");
CREATE INDEX "hotel_promotions_hotelId_active_startsAt_endsAt_idx" ON "hotel_promotions"("hotelId", "active", "startsAt", "endsAt");

ALTER TABLE "wallets" ADD CONSTRAINT "wallets_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "mpesa_payment_requests" ADD CONSTRAINT "mpesa_payment_requests_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "mpesa_payment_requests" ADD CONSTRAINT "mpesa_payment_requests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "mpesa_payment_requests" ADD CONSTRAINT "mpesa_payment_requests_walletTransactionId_fkey" FOREIGN KEY ("walletTransactionId") REFERENCES "wallet_transactions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "escrow_transactions" ADD CONSTRAINT "escrow_transactions_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "escrow_transactions" ADD CONSTRAINT "escrow_transactions_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "escrow_transactions" ADD CONSTRAINT "escrow_transactions_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "escrow_transactions" ADD CONSTRAINT "escrow_transactions_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "escrow_transactions" ADD CONSTRAINT "escrow_transactions_walletTransactionId_fkey" FOREIGN KEY ("walletTransactionId") REFERENCES "wallet_transactions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "withdrawal_requests" ADD CONSTRAINT "withdrawal_requests_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "withdrawal_requests" ADD CONSTRAINT "withdrawal_requests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "withdrawal_requests" ADD CONSTRAINT "withdrawal_requests_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "wallets"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hotels" ADD CONSTRAINT "hotels_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hotels" ADD CONSTRAINT "hotels_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hotels" ADD CONSTRAINT "hotels_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hotel_rooms" ADD CONSTRAINT "hotel_rooms_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "room_availability" ADD CONSTRAINT "room_availability_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "hotel_rooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hotel_bookings" ADD CONSTRAINT "hotel_bookings_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "tenants"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hotel_bookings" ADD CONSTRAINT "hotel_bookings_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hotel_bookings" ADD CONSTRAINT "hotel_bookings_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "hotel_rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "hotel_bookings" ADD CONSTRAINT "hotel_bookings_guestId_fkey" FOREIGN KEY ("guestId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hotel_bookings" ADD CONSTRAINT "hotel_bookings_walletTransactionId_fkey" FOREIGN KEY ("walletTransactionId") REFERENCES "wallet_transactions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "hotel_reviews" ADD CONSTRAINT "hotel_reviews_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hotel_reviews" ADD CONSTRAINT "hotel_reviews_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "hotel_promotions" ADD CONSTRAINT "hotel_promotions_hotelId_fkey" FOREIGN KEY ("hotelId") REFERENCES "hotels"("id") ON DELETE CASCADE ON UPDATE CASCADE;
