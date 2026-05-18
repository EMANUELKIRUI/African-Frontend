import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { RolesGuard } from "../../common/guards/roles.guard";
import { JwtUser } from "../../common/types/jwt-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CompaniesService } from "./companies.service";
import { CreateCompanyDto } from "./dto/create-company.dto";

@ApiBearerAuth()
@ApiTags("companies")
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("companies")
export class CompaniesController {
  constructor(private readonly companiesService: CompaniesService) {}

  @Post()
  createCompany(@CurrentUser() user: JwtUser, @Body() dto: CreateCompanyDto) {
    return this.companiesService.createCompany(user, dto);
  }

  @Roles(Role.COMPANY_ADMIN, Role.ADMIN, Role.SUPER_ADMIN)
  @Get("me")
  getMyCompanies(@CurrentUser() user: JwtUser) {
    return this.companiesService.getMyCompanies(user.sub);
  }
}
