import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { AccountStatus, Role, User } from "@prisma/client";
import { Request } from "express";
import * as argon2 from "argon2";
import { randomUUID } from "crypto";
import { PrismaService } from "../../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService
  ) {}

  async register(dto: RegisterDto, request: Request) {
    const tenant = await this.resolveTenant(dto.tenantSlug);
    const existingUser = await this.prisma.user.findFirst({
      where: {
        tenantId: tenant.id,
        OR: [{ phone: dto.phone }, ...(dto.email ? [{ email: dto.email }] : [])]
      }
    });

    if (existingUser) throw new ConflictException("A user with this phone or email already exists.");

    const passwordHash = await argon2.hash(dto.password);
    const user = await this.prisma.user.create({
      data: {
        tenantId: tenant.id,
        fullName: dto.fullName,
        email: dto.email?.toLowerCase(),
        phone: dto.phone,
        passwordHash,
        roles: [Role.CUSTOMER],
        status: AccountStatus.ACTIVE
      }
    });

    await this.audit(tenant.id, user.id, "auth.register", "User", user.id);
    return this.issueTokens(user, request);
  }

  async login(dto: LoginDto, request: Request) {
    const tenant = await this.resolveTenant(dto.tenantSlug);
    const user = await this.prisma.user.findUnique({
      where: {
        tenantId_phone: {
          tenantId: tenant.id,
          phone: dto.phone
        }
      }
    });

    if (!user) throw new UnauthorizedException("Invalid phone or password.");
    if (user.status !== AccountStatus.ACTIVE) throw new UnauthorizedException("Account is not active.");

    const passwordMatches = await argon2.verify(user.passwordHash, dto.password);
    if (!passwordMatches) throw new UnauthorizedException("Invalid phone or password.");

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    await this.audit(tenant.id, user.id, "auth.login", "User", user.id);
    return this.issueTokens(user, request);
  }

  async refresh(refreshToken: string, request: Request) {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; sessionId: string }>(refreshToken, {
        secret: this.config.get<string>("JWT_REFRESH_SECRET")
      });
      const session = await this.prisma.session.findFirst({
        where: {
          id: payload.sessionId,
          userId: payload.sub,
          revokedAt: null,
          expiresAt: { gt: new Date() }
        }
      });
      if (!session) throw new UnauthorizedException("Refresh session is no longer active.");

      const tokenMatches = await argon2.verify(session.refreshTokenHash, refreshToken);
      if (!tokenMatches) throw new UnauthorizedException("Refresh token has been rotated.");

      const user = await this.prisma.user.findUniqueOrThrow({ where: { id: payload.sub } });
      await this.prisma.session.update({
        where: { id: session.id },
        data: { revokedAt: new Date() }
      });
      return this.issueTokens(user, request);
    } catch {
      throw new UnauthorizedException("Invalid refresh token.");
    }
  }

  async logout(userId: string) {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() }
    });
    return { success: true };
  }

  private async issueTokens(user: User, request: Request) {
    const sessionId = randomUUID();
    const payload = {
      sub: user.id,
      tenantId: user.tenantId,
      phone: user.phone,
      email: user.email,
      roles: user.roles,
      sessionId
    };

    const accessToken = await this.jwt.signAsync(payload);
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>("JWT_REFRESH_SECRET"),
      expiresIn: this.config.get<string>("JWT_REFRESH_EXPIRES_IN", "7d")
    });

    await this.prisma.session.create({
      data: {
        id: sessionId,
        userId: user.id,
        refreshTokenHash: await argon2.hash(refreshToken),
        userAgent: request.headers["user-agent"],
        ipAddress: request.ip,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        tenantId: user.tenantId,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        roles: user.roles
      }
    };
  }

  private async resolveTenant(slug?: string) {
    const tenantSlug = slug || this.config.get<string>("DEFAULT_TENANT_SLUG", "kenya");
    const tenant = await this.prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new NotFoundException("Tenant not found.");
    return tenant;
  }

  private async audit(tenantId: string, actorId: string, action: string, entity: string, entityId: string) {
    await this.prisma.auditLog.create({
      data: {
        tenantId,
        actorId,
        action,
        entity,
        entityId
      }
    });
  }
}
