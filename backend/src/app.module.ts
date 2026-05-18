import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AdminModule } from "./modules/admin/admin.module";
import { AuthModule } from "./modules/auth/auth.module";
import { CompaniesModule } from "./modules/companies/companies.module";
import { HealthModule } from "./modules/health/health.module";
import { HotelsModule } from "./modules/hotels/hotels.module";
import { MarketplaceModule } from "./modules/marketplace/marketplace.module";
import { MessagingModule } from "./modules/messaging/messaging.module";
import { PaymentsModule } from "./modules/payments/payments.module";
import { SellersModule } from "./modules/sellers/sellers.module";
import { UsersModule } from "./modules/users/users.module";
import { VideosModule } from "./modules/videos/videos.module";
import { PrismaModule } from "./prisma/prisma.module";
import { RedisModule } from "./redis/redis.module";
import { validateEnv } from "./config/env.validation";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    PrismaModule,
    RedisModule,
    HealthModule,
    HotelsModule,
    AuthModule,
    UsersModule,
    SellersModule,
    CompaniesModule,
    MarketplaceModule,
    MessagingModule,
    VideosModule,
    PaymentsModule,
    AdminModule
  ]
})
export class AppModule {}
