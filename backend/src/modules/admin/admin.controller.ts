import { Body, Controller, Get, Param, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { RolesGuard } from "../../common/guards/roles.guard";
import { JwtUser } from "../../common/types/jwt-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { AdminService } from "./admin.service";
import { UpdateAccountStatusDto } from "./dto/update-account-status.dto";
import { UpdateVerificationStatusDto } from "./dto/update-verification-status.dto";

@ApiBearerAuth()
@ApiTags("admin")
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("admin")
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get("dashboard")
  getDashboard(@CurrentUser() user: JwtUser) {
    return this.adminService.getDashboard(user.tenantId);
  }

  @Get("users")
  listUsers(@CurrentUser() user: JwtUser) {
    return this.adminService.listUsers(user.tenantId);
  }

  @Get("sellers")
  listSellers(@CurrentUser() user: JwtUser) {
    return this.adminService.listSellers(user.tenantId);
  }

  @Get("companies")
  listCompanies(@CurrentUser() user: JwtUser) {
    return this.adminService.listCompanies(user.tenantId);
  }

  @Patch("users/:id/status")
  updateUserStatus(
    @CurrentUser() user: JwtUser,
    @Param("id") id: string,
    @Body() dto: UpdateAccountStatusDto
  ) {
    return this.adminService.updateUserStatus(user, id, dto);
  }

  @Patch("sellers/:id/verification")
  updateSellerVerification(
    @CurrentUser() user: JwtUser,
    @Param("id") id: string,
    @Body() dto: UpdateVerificationStatusDto
  ) {
    return this.adminService.updateSellerVerification(user, id, dto);
  }

  @Patch("companies/:id/verification")
  updateCompanyVerification(
    @CurrentUser() user: JwtUser,
    @Param("id") id: string,
    @Body() dto: UpdateVerificationStatusDto
  ) {
    return this.adminService.updateCompanyVerification(user, id, dto);
  }
}
