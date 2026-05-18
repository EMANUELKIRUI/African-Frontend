import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { RolesGuard } from "../../common/guards/roles.guard";
import { JwtUser } from "../../common/types/jwt-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { OptionalJwtAuthGuard } from "../auth/guards/optional-jwt-auth.guard";
import { AddProductMediaDto } from "./dto/add-product-media.dto";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { CreateProductDto } from "./dto/create-product.dto";
import { CreateReviewDto } from "./dto/create-review.dto";
import { ProductQueryDto } from "./dto/product-query.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { MarketplaceService } from "./marketplace.service";

@ApiTags("marketplace")
@Controller("marketplace")
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Get("categories")
  getCategories(@CurrentUser() user: JwtUser) {
    return this.marketplaceService.getCategories(user?.tenantId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Post("categories")
  createCategory(@CurrentUser() user: JwtUser, @Body() dto: CreateCategoryDto) {
    return this.marketplaceService.createCategory(user, dto);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get("products")
  searchProducts(@Query() query: ProductQueryDto, @CurrentUser() user?: JwtUser) {
    return this.marketplaceService.searchProducts(query, user?.tenantId);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get("products/featured")
  getFeatured(@Query() query: ProductQueryDto, @CurrentUser() user?: JwtUser) {
    return this.marketplaceService.searchProducts({ ...query, featured: true }, user?.tenantId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("products/recommendations")
  getRecommendations(@CurrentUser() user: JwtUser, @Query() query: ProductQueryDto) {
    return this.marketplaceService.getRecommendations(user, query);
  }

  @Get("products/:id")
  @UseGuards(OptionalJwtAuthGuard)
  getProduct(@Param("id") id: string, @CurrentUser() user?: JwtUser) {
    return this.marketplaceService.getProduct(id, user?.tenantId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SELLER, Role.ADMIN, Role.SUPER_ADMIN)
  @Post("products")
  createProduct(@CurrentUser() user: JwtUser, @Body() dto: CreateProductDto) {
    return this.marketplaceService.createProduct(user, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SELLER, Role.ADMIN, Role.SUPER_ADMIN)
  @Patch("products/:id")
  updateProduct(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: UpdateProductDto) {
    return this.marketplaceService.updateProduct(user, id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SELLER, Role.ADMIN, Role.SUPER_ADMIN)
  @Delete("products/:id")
  deleteProduct(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.marketplaceService.deleteProduct(user, id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.SELLER, Role.ADMIN, Role.SUPER_ADMIN)
  @Post("products/:id/media")
  addMedia(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: AddProductMediaDto) {
    return this.marketplaceService.addMedia(user, id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("products/:id/wishlist")
  addToWishlist(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.marketplaceService.addToWishlist(user, id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get("wishlist")
  getWishlist(@CurrentUser() user: JwtUser, @Query() query: ProductQueryDto) {
    return this.marketplaceService.getWishlist(user, query);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete("products/:id/wishlist")
  removeFromWishlist(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.marketplaceService.removeFromWishlist(user, id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post("products/:id/reviews")
  reviewProduct(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: CreateReviewDto) {
    return this.marketplaceService.reviewProduct(user, id, dto);
  }

  @Get("sellers/:id")
  @UseGuards(OptionalJwtAuthGuard)
  getSellerProfile(@Param("id") id: string, @CurrentUser() user?: JwtUser) {
    return this.marketplaceService.getSellerProfile(id, user?.tenantId);
  }
}
