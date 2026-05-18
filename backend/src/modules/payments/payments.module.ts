import { Module } from "@nestjs/common";
import { DarajaService } from "./daraja.service";
import { PaymentsController } from "./payments.controller";
import { PaymentsService } from "./payments.service";

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, DarajaService],
  exports: [PaymentsService]
})
export class PaymentsModule {}
