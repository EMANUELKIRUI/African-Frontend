import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { Role } from "@prisma/client";
import { JwtUser } from "../../common/types/jwt-user.type";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateSellerDto } from "./dto/create-seller.dto";

@Injectable()
export class SellersService {
  constructor(private readonly prisma: PrismaService) {}

  async createSellerProfile(user: JwtUser, dto: CreateSellerDto) {
    const existingSeller = await this.prisma.seller.findUnique({ where: { userId: user.sub } });
    if (existingSeller) throw new ConflictException("Seller profile already exists.");

    const seller = await this.prisma.$transaction(async (tx) => {
      const createdSeller = await tx.seller.create({
        data: {
          tenantId: user.tenantId,
          userId: user.sub,
          displayName: dto.displayName,
          bio: dto.bio
        }
      });

      await tx.user.update({
        where: { id: user.sub },
        data: {
          roles: {
            push: Role.SELLER
          }
        }
      });

      await tx.auditLog.create({
        data: {
          tenantId: user.tenantId,
          actorId: user.sub,
          action: "seller.create",
          entity: "Seller",
          entityId: createdSeller.id
        }
      });

      return createdSeller;
    });

    return seller;
  }

  async getMySellerProfile(userId: string) {
    const seller = await this.prisma.seller.findUnique({
      where: { userId },
      include: { user: true }
    });
    if (!seller) throw new NotFoundException("Seller profile not found.");
    return seller;
  }
}
