import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { HotelBookingStatus, HotelStatus, Prisma, PromotionType, Role, RoomStatus } from "@prisma/client";
import { JwtUser } from "../../common/types/jwt-user.type";
import { PrismaService } from "../../prisma/prisma.service";
import { AvailabilityQueryDto, UpsertAvailabilityDto } from "./dto/availability.dto";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { CreateHotelReviewDto } from "./dto/create-hotel-review.dto";
import { CreateHotelDto } from "./dto/create-hotel.dto";
import { CreatePromotionDto } from "./dto/create-promotion.dto";
import { CreateRoomDto } from "./dto/create-room.dto";
import { HotelQueryDto } from "./dto/hotel-query.dto";

@Injectable()
export class HotelsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {}

  async searchHotels(query: HotelQueryDto, tenantId?: string) {
    const resolvedTenantId = await this.resolveTenantId(tenantId);
    const where: Prisma.HotelWhereInput = {
      tenantId: resolvedTenantId,
      status: query.status || HotelStatus.ACTIVE,
      city: query.city ? { contains: query.city, mode: "insensitive" } : undefined,
      OR: query.q
        ? [
            { name: { contains: query.q, mode: "insensitive" } },
            { description: { contains: query.q, mode: "insensitive" } },
            { amenities: { has: query.q } }
          ]
        : undefined
    };
    const skip = (query.page - 1) * query.limit;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.hotel.findMany({
        where,
        include: { rooms: { where: { status: RoomStatus.ACTIVE }, take: 3 }, reviews: { take: 3 } },
        orderBy: [{ rating: "desc" }, { createdAt: "desc" }],
        skip,
        take: query.limit
      }),
      this.prisma.hotel.count({ where })
    ]);

    return { items, pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) } };
  }

  async getHotel(id: string, tenantId?: string) {
    const resolvedTenantId = await this.resolveTenantId(tenantId);
    const hotel = await this.prisma.hotel.findFirst({
      where: { id, tenantId: resolvedTenantId },
      include: {
        rooms: { where: { status: RoomStatus.ACTIVE } },
        promotions: { where: { active: true } },
        reviews: { include: { user: true }, orderBy: { createdAt: "desc" }, take: 20 }
      }
    });
    if (!hotel) throw new NotFoundException("Hotel not found.");
    return hotel;
  }

  async createHotel(user: JwtUser, dto: CreateHotelDto) {
    if (!this.canManageHotels(user)) throw new ForbiddenException("Hotel management role is required.");
    return this.prisma.hotel.create({
      data: {
        tenantId: user.tenantId,
        ownerId: user.sub,
        companyId: dto.companyId,
        name: dto.name,
        slug: await this.uniqueHotelSlug(user.tenantId, dto.name),
        description: dto.description,
        address: dto.address,
        city: dto.city,
        country: dto.country,
        amenities: dto.amenities || [],
        images: dto.images || [],
        status: dto.status || HotelStatus.DRAFT
      }
    });
  }

  async createRoom(user: JwtUser, hotelId: string, dto: CreateRoomDto) {
    await this.assertHotelManager(user, hotelId);
    return this.prisma.hotelRoom.create({
      data: {
        hotelId,
        name: dto.name,
        description: dto.description,
        capacity: dto.capacity,
        quantity: dto.quantity,
        basePrice: dto.basePrice,
        currency: dto.currency || "KES",
        amenities: dto.amenities || [],
        images: dto.images || [],
        status: dto.status || RoomStatus.ACTIVE
      }
    });
  }

  async upsertAvailability(user: JwtUser, roomId: string, dto: UpsertAvailabilityDto) {
    const room = await this.getManagedRoom(user, roomId);
    await this.prisma.$transaction(
      dto.days.map((day) =>
        this.prisma.roomAvailability.upsert({
          where: { roomId_date: { roomId: room.id, date: this.dateOnly(day.date) } },
          update: {
            availableRooms: day.availableRooms,
            priceOverride: day.priceOverride,
            closed: day.closed ?? false
          },
          create: {
            roomId: room.id,
            date: this.dateOnly(day.date),
            availableRooms: day.availableRooms,
            priceOverride: day.priceOverride,
            closed: day.closed ?? false
          }
        })
      )
    );
    return { success: true };
  }

  async getAvailability(roomId: string, query: AvailabilityQueryDto) {
    const room = await this.prisma.hotelRoom.findUnique({ where: { id: roomId } });
    if (!room) throw new NotFoundException("Room not found.");
    const days = this.daysBetween(query.startDate, query.endDate);
    const overrides = await this.prisma.roomAvailability.findMany({
      where: { roomId, date: { gte: this.dateOnly(query.startDate), lt: this.dateOnly(query.endDate) } }
    });
    const bookings = await this.bookingCounts(roomId, query.startDate, query.endDate);

    return days.map((date) => {
      const key = date.toISOString().slice(0, 10);
      const override = overrides.find((item) => item.date.toISOString().slice(0, 10) === key);
      const booked = bookings.get(key) || 0;
      const inventory = override?.availableRooms ?? room.quantity;
      return {
        date: key,
        availableRooms: override?.closed ? 0 : Math.max(inventory - booked, 0),
        price: override?.priceOverride ?? room.basePrice,
        closed: override?.closed ?? false
      };
    });
  }

  async createBooking(user: JwtUser, dto: CreateBookingDto) {
    const room = await this.prisma.hotelRoom.findUnique({ where: { id: dto.roomId }, include: { hotel: true } });
    if (!room || room.hotel.tenantId !== user.tenantId) throw new NotFoundException("Room not found.");
    if (room.status !== RoomStatus.ACTIVE || room.hotel.status !== HotelStatus.ACTIVE) {
      throw new BadRequestException("Room is not bookable.");
    }

    const rooms = dto.rooms || 1;
    const pricing = await this.priceStay(room.id, dto.checkIn, dto.checkOut, rooms, dto.promotionCode);
    if (!pricing.available) throw new BadRequestException("Room is not available for the selected dates.");

    return this.prisma.hotelBooking.create({
      data: {
        tenantId: user.tenantId,
        hotelId: room.hotelId,
        roomId: room.id,
        guestId: user.sub,
        checkIn: this.dateOnly(dto.checkIn),
        checkOut: this.dateOnly(dto.checkOut),
        nights: pricing.nights,
        rooms,
        totalAmount: pricing.total,
        currency: room.currency,
        status: HotelBookingStatus.PENDING_PAYMENT,
        contactName: dto.contactName,
        contactPhone: dto.contactPhone,
        promotionCode: dto.promotionCode,
        specialRequests: dto.specialRequests
      },
      include: { hotel: true, room: true }
    });
  }

  getMyBookings(user: JwtUser) {
    return this.prisma.hotelBooking.findMany({
      where: { tenantId: user.tenantId, guestId: user.sub },
      include: { hotel: true, room: true },
      orderBy: { createdAt: "desc" }
    });
  }

  async cancelBooking(user: JwtUser, id: string) {
    const booking = await this.prisma.hotelBooking.findFirst({ where: { id, tenantId: user.tenantId } });
    if (!booking) throw new NotFoundException("Booking not found.");
    if (booking.guestId !== user.sub && !this.canManageHotels(user)) throw new ForbiddenException("Forbidden.");
    const cancellableStatuses: HotelBookingStatus[] = [
      HotelBookingStatus.PENDING_PAYMENT,
      HotelBookingStatus.CONFIRMED
    ];
    if (!cancellableStatuses.includes(booking.status)) {
      throw new BadRequestException("Booking cannot be cancelled.");
    }
    return this.prisma.hotelBooking.update({ where: { id }, data: { status: HotelBookingStatus.CANCELLED } });
  }

  async reviewHotel(user: JwtUser, hotelId: string, dto: CreateHotelReviewDto) {
    await this.getHotel(hotelId, user.tenantId);
    return this.prisma.hotelReview.upsert({
      where: { hotelId_userId: { hotelId, userId: user.sub } },
      create: { hotelId, userId: user.sub, rating: dto.rating, comment: dto.comment },
      update: { rating: dto.rating, comment: dto.comment }
    });
  }

  async createPromotion(user: JwtUser, hotelId: string, dto: CreatePromotionDto) {
    await this.assertHotelManager(user, hotelId);
    return this.prisma.hotelPromotion.create({
      data: {
        hotelId,
        code: dto.code.toUpperCase(),
        type: dto.type,
        value: dto.value,
        startsAt: new Date(dto.startsAt),
        endsAt: new Date(dto.endsAt)
      }
    });
  }

  private async priceStay(roomId: string, checkIn: string, checkOut: string, rooms: number, promotionCode?: string) {
    const availability = await this.getAvailability(roomId, { startDate: checkIn, endDate: checkOut });
    if (availability.length === 0) throw new BadRequestException("Check-out must be after check-in.");
    const available = availability.every((day) => !day.closed && day.availableRooms >= rooms);
    const room = await this.prisma.hotelRoom.findUniqueOrThrow({ where: { id: roomId }, include: { hotel: true } });
    let total = availability.reduce((sum, day) => sum + Number(day.price) * rooms, 0);

    if (promotionCode) {
      const promo = await this.prisma.hotelPromotion.findFirst({
        where: {
          hotelId: room.hotelId,
          code: promotionCode.toUpperCase(),
          active: true,
          startsAt: { lte: new Date() },
          endsAt: { gte: new Date() }
        }
      });
      if (promo) {
        total =
          promo.type === PromotionType.PERCENTAGE
            ? total * (1 - Number(promo.value) / 100)
            : Math.max(total - Number(promo.value), 0);
      }
    }

    return { available, nights: availability.length, total };
  }

  private async bookingCounts(roomId: string, startDate: string, endDate: string) {
    const bookings = await this.prisma.hotelBooking.findMany({
      where: {
        roomId,
        status: { in: [HotelBookingStatus.PENDING_PAYMENT, HotelBookingStatus.CONFIRMED, HotelBookingStatus.CHECKED_IN] },
        checkIn: { lt: this.dateOnly(endDate) },
        checkOut: { gt: this.dateOnly(startDate) }
      }
    });
    const counts = new Map<string, number>();
    for (const booking of bookings) {
      for (const date of this.daysBetween(booking.checkIn.toISOString(), booking.checkOut.toISOString())) {
        const key = date.toISOString().slice(0, 10);
        counts.set(key, (counts.get(key) || 0) + booking.rooms);
      }
    }
    return counts;
  }

  private async getManagedRoom(user: JwtUser, roomId: string) {
    const room = await this.prisma.hotelRoom.findUnique({ where: { id: roomId }, include: { hotel: true } });
    if (!room) throw new NotFoundException("Room not found.");
    await this.assertHotelManager(user, room.hotelId);
    return room;
  }

  private async assertHotelManager(user: JwtUser, hotelId: string) {
    const hotel = await this.prisma.hotel.findFirst({ where: { id: hotelId, tenantId: user.tenantId } });
    if (!hotel) throw new NotFoundException("Hotel not found.");
    if (hotel.ownerId === user.sub || this.canManageHotels(user)) return hotel;
    throw new ForbiddenException("Only the hotel owner or admin can manage this hotel.");
  }

  private canManageHotels(user: JwtUser) {
    const managerRoles: Role[] = [Role.COMPANY_ADMIN, Role.ADMIN, Role.SUPER_ADMIN];
    return user.roles.some((role) => managerRoles.includes(role));
  }

  private async resolveTenantId(tenantId?: string) {
    if (tenantId) return tenantId;
    const slug = this.config.get<string>("DEFAULT_TENANT_SLUG", "kenya");
    const tenant = await this.prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) throw new NotFoundException("Default tenant not found.");
    return tenant.id;
  }

  private daysBetween(startDate: string, endDate: string) {
    const start = this.dateOnly(startDate);
    const end = this.dateOnly(endDate);
    const days: Date[] = [];
    for (const date = new Date(start); date < end; date.setUTCDate(date.getUTCDate() + 1)) {
      days.push(new Date(date));
    }
    return days;
  }

  private dateOnly(value: string) {
    const date = new Date(value);
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  }

  private async uniqueHotelSlug(tenantId: string, name: string) {
    const base = this.slugify(name);
    let slug = base;
    let index = 2;
    while (await this.prisma.hotel.findFirst({ where: { tenantId, slug } })) {
      slug = `${base}-${index++}`;
    }
    return slug;
  }

  private slugify(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
}
