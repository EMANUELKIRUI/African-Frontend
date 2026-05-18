import { ConflictException, Injectable } from "@nestjs/common";
import { Role } from "@prisma/client";
import { JwtUser } from "../../common/types/jwt-user.type";
import { PrismaService } from "../../prisma/prisma.service";
import { CreateCompanyDto } from "./dto/create-company.dto";

@Injectable()
export class CompaniesService {
  constructor(private readonly prisma: PrismaService) {}

  async createCompany(user: JwtUser, dto: CreateCompanyDto) {
    const slug = this.slugify(dto.name);
    const existingCompany = await this.prisma.company.findUnique({
      where: {
        tenantId_slug: {
          tenantId: user.tenantId,
          slug
        }
      }
    });
    if (existingCompany) throw new ConflictException("Company already exists in this tenant.");

    return this.prisma.$transaction(async (tx) => {
      const company = await tx.company.create({
        data: {
          tenantId: user.tenantId,
          name: dto.name,
          slug,
          type: dto.type,
          registrationNumber: dto.registrationNumber,
          taxNumber: dto.taxNumber,
          users: {
            create: {
              userId: user.sub,
              role: Role.COMPANY_ADMIN
            }
          }
        },
        include: { users: true }
      });

      if (!user.roles.includes(Role.COMPANY_ADMIN)) {
        await tx.user.update({
          where: { id: user.sub },
          data: {
            roles: {
              push: Role.COMPANY_ADMIN
            }
          }
        });
      }

      await tx.auditLog.create({
        data: {
          tenantId: user.tenantId,
          actorId: user.sub,
          action: "company.create",
          entity: "Company",
          entityId: company.id
        }
      });

      return company;
    });
  }

  getMyCompanies(userId: string) {
    return this.prisma.companyUser.findMany({
      where: { userId },
      include: { company: true }
    });
  }

  private slugify(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
}
