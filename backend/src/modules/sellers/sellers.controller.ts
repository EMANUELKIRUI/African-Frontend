import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { RolesGuard } from "../../common/guards/roles.guard";
import { JwtUser } from "../../common/types/jwt-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CreateSellerDto } from "./dto/create-seller.dto";
import { SellersService } from "./sellers.service";

@ApiBearerAuth()
@ApiTags("sellers")
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller("sellers")
export class SellersController {
  constructor(private readonly sellersService: SellersService) {}

  @Post("me")
  createSellerProfile(@CurrentUser() user: JwtUser, @Body() dto: CreateSellerDto) {
    return this.sellersService.createSellerProfile(user, dto);
  }

  @Roles(Role.SELLER, Role.ADMIN, Role.SUPER_ADMIN)
  @Get("me")
  getMySellerProfile(@CurrentUser() user: JwtUser) {
    return this.sellersService.getMySellerProfile(user.sub);
  }
}
