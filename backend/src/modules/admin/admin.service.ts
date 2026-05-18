import { Injectable, NotFoundException } from "@nestjs/common";
import { JwtUser } from "../../common/types/jwt-user.type";
import { PrismaService } from "../../prisma/prisma.service";
import { UpdateAccountStatusDto } from "./dto/update-account-status.dto";
import { UpdateVerificationStatusDto } from "./dto/update-verification-status.dto";

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(tenantId: string) {
    const [users, sellers, companies, pendingSellers, pendingCompanies, auditLogs] =
      await this.prisma.$transaction([
        this.prisma.user.count({ where: { tenantId } }),
        this.prisma.seller.count({ where: { tenantId } }),
        this.prisma.company.count({ where: { tenantId } }),
        this.prisma.seller.count({ where: { tenantId, verificationStatus: "PENDING" } }),
        this.prisma.company.count({ where: { tenantId, verificationStatus: "PENDING" } }),
        this.prisma.auditLog.findMany({
          where: { tenantId },
          orderBy: { createdAt: "desc" },
          take: 10
        })
      ]);

    return {
      users,
      sellers,
      companies,
      pendingVerifications: pendingSellers + pendingCompanies,
      auditLogs
    };
  }

  listUsers(tenantId: string) {
    return this.prisma.user.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        roles: true,
        status: true,
        createdAt: true
      }
    });
  }

  listSellers(tenantId: string) {
    return this.prisma.seller.findMany({
      where: { tenantId },
      include: { user: true },
      orderBy: { createdAt: "desc" }
    });
  }

  listCompanies(tenantId: string) {
    return this.prisma.company.findMany({
      where: { tenantId },
      include: { users: { include: { user: true } } },
      orderBy: { createdAt: "desc" }
    });
  }

  async updateUserStatus(actor: JwtUser, userId: string, dto: UpdateAccountStatusDto) {
    const target = await this.prisma.user.findFirst({
      where: { id: userId, tenantId: actor.tenantId }
    });
    if (!target) throw new NotFoundException("User not found.");

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { status: dto.status }
    });
    await this.audit(actor, "admin.user_status.update", "User", userId, { status: dto.status });
    return updated;
  }

  async updateSellerVerification(actor: JwtUser, sellerId: string, dto: UpdateVerificationStatusDto) {
    const target = await this.prisma.seller.findFirst({
      where: { id: sellerId, tenantId: actor.tenantId }
    });
    if (!target) throw new NotFoundException("Seller not found.");

    const updated = await this.prisma.seller.update({
      where: { id: sellerId },
      data: { verificationStatus: dto.verificationStatus }
    });
    await this.audit(actor, "admin.seller_verification.update", "Seller", sellerId, dto);
    return updated;
  }

  async updateCompanyVerification(actor: JwtUser, companyId: string, dto: UpdateVerificationStatusDto) {
    const target = await this.prisma.company.findFirst({
      where: { id: companyId, tenantId: actor.tenantId }
    });
    if (!target) throw new NotFoundException("Company not found.");

    const updated = await this.prisma.company.update({
      where: { id: companyId },
      data: { verificationStatus: dto.verificationStatus }
    });
    await this.audit(actor, "admin.company_verification.update", "Company", companyId, dto);
    return updated;
  }

  private audit(actor: JwtUser, action: string, entity: string, entityId: string, metadata?: unknown) {
    return this.prisma.auditLog.create({
      data: {
        tenantId: actor.tenantId,
        actorId: actor.sub,
        action,
        entity,
        entityId,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : undefined
      }
    });
  }
}
