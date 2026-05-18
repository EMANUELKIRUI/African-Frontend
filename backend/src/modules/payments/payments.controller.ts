import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtUser } from "../../common/types/jwt-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CreateEscrowDto } from "./dto/create-escrow.dto";
import { StkPushDto } from "./dto/stk-push.dto";
import { TransactionQueryDto } from "./dto/transaction-query.dto";
import { WithdrawalDto } from "./dto/withdrawal.dto";
import { PaymentsService } from "./payments.service";

@ApiTags("payments")
@Controller("payments")
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("wallet")
  getWallet(@CurrentUser() user: JwtUser) {
    return this.paymentsService.getWallet(user);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("transactions")
  getTransactions(@CurrentUser() user: JwtUser, @Query() query: TransactionQueryDto) {
    return this.paymentsService.getTransactions(user, query);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("mpesa/stk-push")
  stkPush(@CurrentUser() user: JwtUser, @Body() dto: StkPushDto) {
    return this.paymentsService.stkPush(user, dto);
  }

  @Post("mpesa/callback")
  mpesaCallback(@Body() body: Record<string, unknown>) {
    return this.paymentsService.handleMpesaCallback(body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("mpesa/requests/:id/retry")
  retryStkPush(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.paymentsService.retryStkPush(user, id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("escrow")
  createEscrow(@CurrentUser() user: JwtUser, @Body() dto: CreateEscrowDto) {
    return this.paymentsService.createEscrow(user, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("escrow")
  getEscrows(@CurrentUser() user: JwtUser) {
    return this.paymentsService.getEscrows(user);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("escrow/:id/release")
  releaseEscrow(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.paymentsService.releaseEscrow(user, id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("withdrawals")
  requestWithdrawal(@CurrentUser() user: JwtUser, @Body() dto: WithdrawalDto) {
    return this.paymentsService.requestWithdrawal(user, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("withdrawals")
  getWithdrawals(@CurrentUser() user: JwtUser) {
    return this.paymentsService.getWithdrawals(user);
  }
}
