import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import {
  EscrowStatus,
  MpesaRequestStatus,
  PaymentProvider,
  PaymentPurpose,
  Prisma,
  WalletTransactionStatus,
  WalletTransactionType,
  WithdrawalStatus
} from "@prisma/client";
import { randomUUID } from "crypto";
import { JwtUser } from "../../common/types/jwt-user.type";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateEscrowDto } from "./dto/create-escrow.dto";
import { StkPushDto } from "./dto/stk-push.dto";
import { TransactionQueryDto } from "./dto/transaction-query.dto";
import { WithdrawalDto } from "./dto/withdrawal.dto";
import { DarajaService } from "./daraja.service";

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly daraja: DarajaService
  ) {}

  async getWallet(user: JwtUser, currency = "KES") {
    return this.ensureWallet(user, currency);
  }

  async getTransactions(user: JwtUser, query: TransactionQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.walletTransaction.findMany({
        where: { tenantId: user.tenantId, userId: user.sub },
        orderBy: { createdAt: "desc" },
        skip,
        take: query.limit
      }),
      this.prisma.walletTransaction.count({ where: { tenantId: user.tenantId, userId: user.sub } })
    ]);

    return { items, pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) } };
  }

  async stkPush(user: JwtUser, dto: StkPushDto) {
    this.assertReasonableAmount(dto.amount);
    const wallet = await this.ensureWallet(user, "KES");
    const purpose = dto.purpose || PaymentPurpose.WALLET_TOP_UP;

    const transaction = await this.prisma.walletTransaction.create({
      data: {
        tenantId: user.tenantId,
        walletId: wallet.id,
        userId: user.sub,
        type: WalletTransactionType.CREDIT,
        status: WalletTransactionStatus.PENDING,
        amount: dto.amount,
        currency: wallet.currency,
        provider: PaymentProvider.MPESA,
        purpose,
        reference: dto.reference
      }
    });

    const response = await this.daraja.stkPush({
      phone: dto.phone,
      amount: dto.amount,
      accountReference: transaction.id,
      transactionDescription: `SokoLink ${purpose}`
    });

    return this.prisma.mpesaPaymentRequest.create({
      data: {
        tenantId: user.tenantId,
        userId: user.sub,
        walletTransactionId: transaction.id,
        checkoutRequestId: response.CheckoutRequestID,
        merchantRequestId: response.MerchantRequestID,
        phone: dto.phone,
        amount: dto.amount,
        currency: wallet.currency,
        purpose,
        status: MpesaRequestStatus.PENDING,
        rawRequest: response
      }
    });
  }

  async handleMpesaCallback(body: Record<string, unknown>) {
    const callback = this.extractCallback(body);
    const request = await this.prisma.mpesaPaymentRequest.findUnique({
      where: { checkoutRequestId: callback.checkoutRequestId },
      include: { walletTransaction: { include: { wallet: true } } }
    });

    if (!request) throw new NotFoundException("M-PESA request not found.");
    if (request.status !== MpesaRequestStatus.PENDING) return { success: true, duplicate: true };

    const success = callback.resultCode === "0";
    await this.prisma.$transaction(async (tx) => {
      await tx.mpesaPaymentRequest.update({
        where: { id: request.id },
        data: {
          status: success ? MpesaRequestStatus.SUCCESS : MpesaRequestStatus.FAILED,
          resultCode: callback.resultCode,
          resultDescription: callback.resultDescription,
          rawCallback: body as Prisma.InputJsonObject
        }
      });

      if (!request.walletTransaction) return;

      await tx.walletTransaction.update({
        where: { id: request.walletTransaction.id },
        data: {
          status: success ? WalletTransactionStatus.COMPLETED : WalletTransactionStatus.FAILED,
          metadata: body as Prisma.InputJsonObject
        }
      });

      if (success && request.purpose === PaymentPurpose.WALLET_TOP_UP) {
        await tx.wallet.update({
          where: { id: request.walletTransaction.walletId },
          data: { balance: { increment: request.amount } }
        });
      }
    });

    return { success: true };
  }

  async retryStkPush(user: JwtUser, id: string) {
    const request = await this.prisma.mpesaPaymentRequest.findFirst({
      where: { id, tenantId: user.tenantId, userId: user.sub, status: MpesaRequestStatus.PENDING }
    });
    if (!request) throw new NotFoundException("Pending M-PESA request not found.");
    if (request.retryCount >= 3) throw new BadRequestException("Maximum retry attempts reached.");

    const response = await this.daraja.stkPush({
      phone: request.phone,
      amount: Number(request.amount),
      accountReference: request.id,
      transactionDescription: `SokoLink ${request.purpose}`
    });

    return this.prisma.mpesaPaymentRequest.update({
      where: { id: request.id },
      data: {
        checkoutRequestId: response.CheckoutRequestID,
        merchantRequestId: response.MerchantRequestID,
        retryCount: { increment: 1 },
        rawRequest: response
      }
    });
  }

  async createEscrow(user: JwtUser, dto: CreateEscrowDto) {
    this.assertReasonableAmount(dto.amount);
    const seller = await this.prisma.user.findFirst({ where: { id: dto.sellerId, tenantId: user.tenantId } });
    if (!seller) throw new NotFoundException("Seller not found.");
    if (seller.id === user.sub) throw new ForbiddenException("Buyer and seller cannot be the same user.");

    const wallet = await this.ensureWallet(user, dto.currency || "KES");
    if (Number(wallet.balance) < dto.amount) throw new BadRequestException("Insufficient wallet balance.");
    const releaseCode = randomUUID().slice(0, 8).toUpperCase();

    return this.prisma.$transaction(async (tx) => {
      const transaction = await tx.walletTransaction.create({
        data: {
          tenantId: user.tenantId,
          walletId: wallet.id,
          userId: user.sub,
          type: WalletTransactionType.HOLD,
          status: WalletTransactionStatus.COMPLETED,
          amount: dto.amount,
          currency: wallet.currency,
          provider: PaymentProvider.ESCROW,
          purpose: PaymentPurpose.ESCROW,
          reference: dto.productId
        }
      });

      await tx.wallet.update({
        where: { id: wallet.id },
        data: {
          balance: { decrement: dto.amount },
          heldBalance: { increment: dto.amount }
        }
      });

      return tx.escrowTransaction.create({
        data: {
          tenantId: user.tenantId,
          buyerId: user.sub,
          sellerId: seller.id,
          productId: dto.productId,
          walletTransactionId: transaction.id,
          amount: dto.amount,
          currency: wallet.currency,
          releaseCode
        }
      });
    });
  }

  getEscrows(user: JwtUser) {
    return this.prisma.escrowTransaction.findMany({
      where: {
        tenantId: user.tenantId,
        OR: [{ buyerId: user.sub }, { sellerId: user.sub }]
      },
      include: { buyer: true, seller: true, product: true },
      orderBy: { createdAt: "desc" }
    });
  }

  async releaseEscrow(user: JwtUser, id: string) {
    const escrow = await this.prisma.escrowTransaction.findFirst({
      where: { id, tenantId: user.tenantId },
      include: { walletTransaction: { include: { wallet: true } } }
    });
    if (!escrow) throw new NotFoundException("Escrow transaction not found.");
    if (escrow.buyerId !== user.sub) throw new ForbiddenException("Only the buyer can release escrow.");
    if (escrow.status !== EscrowStatus.HELD) throw new BadRequestException("Escrow is not releasable.");

    const sellerWallet = await this.ensureWallet({ ...user, sub: escrow.sellerId }, escrow.currency);
    return this.prisma.$transaction(async (tx) => {
      if (escrow.walletTransaction) {
        await tx.wallet.update({
          where: { id: escrow.walletTransaction.walletId },
          data: { heldBalance: { decrement: escrow.amount } }
        });
      }
      await tx.wallet.update({ where: { id: sellerWallet.id }, data: { balance: { increment: escrow.amount } } });
      await tx.walletTransaction.create({
        data: {
          tenantId: user.tenantId,
          walletId: sellerWallet.id,
          userId: escrow.sellerId,
          type: WalletTransactionType.RELEASE,
          status: WalletTransactionStatus.COMPLETED,
          amount: escrow.amount,
          currency: escrow.currency,
          provider: PaymentProvider.ESCROW,
          purpose: PaymentPurpose.ESCROW,
          reference: escrow.id
        }
      });
      return tx.escrowTransaction.update({
        where: { id: escrow.id },
        data: { status: EscrowStatus.RELEASED, releasedAt: new Date() }
      });
    });
  }

  async requestWithdrawal(user: JwtUser, dto: WithdrawalDto) {
    this.assertReasonableAmount(dto.amount);
    const wallet = await this.ensureWallet(user, dto.currency || "KES");
    if (Number(wallet.balance) < dto.amount) throw new BadRequestException("Insufficient wallet balance.");

    return this.prisma.$transaction(async (tx) => {
      await tx.wallet.update({ where: { id: wallet.id }, data: { balance: { decrement: dto.amount } } });
      await tx.walletTransaction.create({
        data: {
          tenantId: user.tenantId,
          walletId: wallet.id,
          userId: user.sub,
          type: WalletTransactionType.DEBIT,
          status: WalletTransactionStatus.PENDING,
          amount: dto.amount,
          currency: wallet.currency,
          provider: PaymentProvider.MPESA,
          purpose: PaymentPurpose.WITHDRAWAL
        }
      });
      return tx.withdrawalRequest.create({
        data: {
          tenantId: user.tenantId,
          userId: user.sub,
          walletId: wallet.id,
          amount: dto.amount,
          currency: wallet.currency,
          phone: dto.phone,
          status: WithdrawalStatus.PROCESSING
        }
      });
    });
  }

  getWithdrawals(user: JwtUser) {
    return this.prisma.withdrawalRequest.findMany({
      where: { tenantId: user.tenantId, userId: user.sub },
      orderBy: { createdAt: "desc" }
    });
  }

  private ensureWallet(user: Pick<JwtUser, "tenantId" | "sub">, currency = "KES") {
    return this.prisma.wallet.upsert({
      where: { userId_currency: { userId: user.sub, currency } },
      update: {},
      create: { tenantId: user.tenantId, userId: user.sub, currency }
    });
  }

  private assertReasonableAmount(amount: number) {
    if (amount > 1000000) throw new BadRequestException("Amount exceeds single transaction risk limit.");
  }

  private extractCallback(body: Record<string, unknown>) {
    const stkCallback = (body.Body as { stkCallback?: Record<string, unknown> } | undefined)?.stkCallback;
    const source = stkCallback || body;
    return {
      checkoutRequestId: String(source.CheckoutRequestID || source.checkoutRequestId || ""),
      resultCode: String(source.ResultCode ?? source.resultCode ?? ""),
      resultDescription: String(source.ResultDesc || source.resultDescription || "")
    };
  }
}
