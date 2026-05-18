import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { RolesGuard } from "../../common/guards/roles.guard";
import { JwtUser } from "../../common/types/jwt-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { OptionalJwtAuthGuard } from "../auth/guards/optional-jwt-auth.guard";
import { AvailabilityQueryDto, UpsertAvailabilityDto } from "./dto/availability.dto";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { CreateHotelReviewDto } from "./dto/create-hotel-review.dto";
import { CreateHotelDto } from "./dto/create-hotel.dto";
import { CreatePromotionDto } from "./dto/create-promotion.dto";
import { CreateRoomDto } from "./dto/create-room.dto";
import { HotelQueryDto } from "./dto/hotel-query.dto";
import { HotelsService } from "./hotels.service";

@ApiTags("hotels")
@Controller("hotels")
export class HotelsController {
  constructor(private readonly hotelsService: HotelsService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Get()
  searchHotels(@Query() query: HotelQueryDto, @CurrentUser() user?: JwtUser) {
    return this.hotelsService.searchHotels(query, user?.tenantId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.COMPANY_ADMIN, Role.ADMIN, Role.SUPER_ADMIN)
  @Post()
  createHotel(@CurrentUser() user: JwtUser, @Body() dto: CreateHotelDto) {
    return this.hotelsService.createHotel(user, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("bookings")
  createBooking(@CurrentUser() user: JwtUser, @Body() dto: CreateBookingDto) {
    return this.hotelsService.createBooking(user, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("bookings/me")
  getMyBookings(@CurrentUser() user: JwtUser) {
    return this.hotelsService.getMyBookings(user);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch("bookings/:id/cancel")
  cancelBooking(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.hotelsService.cancelBooking(user, id);
  }

  @Get("rooms/:roomId/availability")
  getAvailability(@Param("roomId") roomId: string, @Query() query: AvailabilityQueryDto) {
    return this.hotelsService.getAvailability(roomId, query);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("rooms/:roomId/availability")
  upsertAvailability(@CurrentUser() user: JwtUser, @Param("roomId") roomId: string, @Body() dto: UpsertAvailabilityDto) {
    return this.hotelsService.upsertAvailability(user, roomId, dto);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(":id")
  getHotel(@Param("id") id: string, @CurrentUser() user?: JwtUser) {
    return this.hotelsService.getHotel(id, user?.tenantId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post(":id/rooms")
  createRoom(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: CreateRoomDto) {
    return this.hotelsService.createRoom(user, id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post(":id/reviews")
  reviewHotel(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: CreateHotelReviewDto) {
    return this.hotelsService.reviewHotel(user, id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post(":id/promotions")
  createPromotion(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: CreatePromotionDto) {
    return this.hotelsService.createPromotion(user, id, dto);
  }
}
