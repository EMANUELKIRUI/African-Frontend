import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { UpdateProfileDto } from "./dto/update-profile.dto";

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        tenantId: true,
        fullName: true,
        email: true,
        phone: true,
        roles: true,
        status: true,
        seller: true,
        companyUsers: {
          include: { company: true }
        },
        createdAt: true
      }
    });

    if (!user) throw new NotFoundException("User not found.");
    return user;
  }

  updateMe(userId: string, dto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        fullName: dto.fullName,
        email: dto.email?.toLowerCase()
      },
      select: {
        id: true,
        tenantId: true,
        fullName: true,
        email: true,
        phone: true,
        roles: true,
        status: true,
        updatedAt: true
      }
    });
  }
}
