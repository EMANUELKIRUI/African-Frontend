import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Prisma, ProductStatus, Role } from "@prisma/client";
import { JwtUser } from "../../common/types/jwt-user.type";
import { PrismaService } from "../../prisma/prisma.service";
import { AddProductMediaDto } from "./dto/add-product-media.dto";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { CreateProductDto } from "./dto/create-product.dto";
import { CreateReviewDto } from "./dto/create-review.dto";
import { ProductQueryDto } from "./dto/product-query.dto";
import { UpdateProductDto } from "./dto/update-product.dto";

@Injectable()
export class MarketplaceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {}

  async getCategories(tenantId?: string) {
    const resolvedTenantId = await this.resolveTenantId(tenantId);
    return this.prisma.category.findMany({
      where: { tenantId: resolvedTenantId },
      include: { children: true },
      orderBy: { name: "asc" }
    });
  }

  createCategory(user: JwtUser, dto: CreateCategoryDto) {
    return this.prisma.category.create({
      data: {
        tenantId: user.tenantId,
        parentId: dto.parentId,
        name: dto.name,
        slug: this.slugify(dto.name)
      }
    });
  }

  async searchProducts(query: ProductQueryDto, tenantId?: string) {
    const resolvedTenantId = await this.resolveTenantId(tenantId);
    const where = this.productWhere(query, resolvedTenantId);
    const skip = (query.page - 1) * query.limit;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        include: this.productInclude(),
        orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
        skip,
        take: query.limit
      }),
      this.prisma.product.count({ where })
    ]);

    return {
      items,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit)
      }
    };
  }

  getRecommendations(user: JwtUser, query: ProductQueryDto) {
    return this.searchProducts(
      {
        ...query,
        status: ProductStatus.ACTIVE,
        limit: query.limit || 20
      },
      user.tenantId
    );
  }

  async getProduct(id: string, tenantId?: string) {
    const resolvedTenantId = await this.resolveTenantId(tenantId);
    const product = await this.prisma.product.findFirst({
      where: { id, tenantId: resolvedTenantId },
      include: this.productInclude()
    });
    if (!product) throw new NotFoundException("Product not found.");
    return product;
  }

  async createProduct(user: JwtUser, dto: CreateProductDto) {
    const seller = await this.prisma.seller.findUnique({ where: { userId: user.sub } });
    if (!seller && !this.isAdmin(user)) throw new ForbiddenException("Seller profile is required.");

    return this.prisma.product.create({
      data: {
        tenantId: user.tenantId,
        sellerId: seller?.id ?? (await this.firstTenantSeller(user.tenantId)),
        companyId: dto.companyId,
        categoryId: dto.categoryId,
        title: dto.title,
        slug: await this.uniqueSlug(user.tenantId, dto.title),
        description: dto.description,
        price: dto.price,
        currency: dto.currency || "KES",
        stock: dto.stock ?? 1,
        location: dto.location,
        status: dto.status || ProductStatus.DRAFT,
        featured: dto.featured ?? false,
        tags: dto.tags || []
      },
      include: this.productInclude()
    });
  }

  async updateProduct(user: JwtUser, id: string, dto: UpdateProductDto) {
    await this.assertProductOwner(user, id);
    return this.prisma.product.update({
      where: { id },
      data: {
        ...dto,
        slug: dto.title ? await this.uniqueSlug(user.tenantId, dto.title, id) : undefined
      },
      include: this.productInclude()
    });
  }

  async deleteProduct(user: JwtUser, id: string) {
    await this.assertProductOwner(user, id);
    await this.prisma.product.update({
      where: { id },
      data: { status: ProductStatus.ARCHIVED }
    });
    return { success: true };
  }

  async addMedia(user: JwtUser, productId: string, dto: AddProductMediaDto) {
    await this.assertProductOwner(user, productId);
    return this.prisma.productMedia.create({
      data: {
        productId,
        type: dto.type,
        url: dto.url,
        thumbnailUrl: dto.thumbnailUrl,
        sortOrder: dto.sortOrder ?? 0
      }
    });
  }

  async addToWishlist(user: JwtUser, productId: string) {
    await this.ensureProductTenant(user.tenantId, productId);
    return this.prisma.wishlist.upsert({
      where: { userId_productId: { userId: user.sub, productId } },
      update: {},
      create: { userId: user.sub, productId }
    });
  }

  async getWishlist(user: JwtUser, query: ProductQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const [items, total] = await this.prisma.$transaction([
      this.prisma.wishlist.findMany({
        where: {
          userId: user.sub,
          product: this.productWhere(query, user.tenantId)
        },
        include: { product: { include: this.productInclude() } },
        orderBy: { createdAt: "desc" },
        skip,
        take: query.limit
      }),
      this.prisma.wishlist.count({
        where: {
          userId: user.sub,
          product: this.productWhere(query, user.tenantId)
        }
      })
    ]);

    return {
      items: items.map((item) => item.product),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit)
      }
    };
  }

  async removeFromWishlist(user: JwtUser, productId: string) {
    await this.prisma.wishlist.deleteMany({
      where: { userId: user.sub, productId }
    });
    return { success: true };
  }

  async reviewProduct(user: JwtUser, productId: string, dto: CreateReviewDto) {
    await this.ensureProductTenant(user.tenantId, productId);
    return this.prisma.productReview.upsert({
      where: { userId_productId: { userId: user.sub, productId } },
      create: {
        userId: user.sub,
        productId,
        rating: dto.rating,
        comment: dto.comment
      },
      update: {
        rating: dto.rating,
        comment: dto.comment
      }
    });
  }

  async getSellerProfile(id: string, tenantId?: string) {
    const resolvedTenantId = await this.resolveTenantId(tenantId);
    const seller = await this.prisma.seller.findFirst({
      where: { id, tenantId: resolvedTenantId },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            phone: true,
            email: true,
            createdAt: true
          }
        },
        products: {
          where: { status: ProductStatus.ACTIVE },
          include: this.productInclude(),
          orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
          take: 20
        }
      }
    });

    if (!seller) throw new NotFoundException("Seller profile not found.");
    return seller;
  }

  private productWhere(query: ProductQueryDto, tenantId: string): Prisma.ProductWhereInput {
    return {
      tenantId,
      categoryId: query.categoryId,
      status: query.status,
      featured: query.featured,
      price: {
        gte: query.minPrice,
        lte: query.maxPrice
      },
      OR: query.q
        ? [
            { title: { contains: query.q, mode: "insensitive" } },
            { description: { contains: query.q, mode: "insensitive" } },
            { tags: { has: query.q } }
          ]
        : undefined
    };
  }

  private productInclude() {
    return {
      seller: true,
      company: true,
      category: true,
      media: { orderBy: { sortOrder: "asc" as const } },
      reviews: { take: 5, orderBy: { createdAt: "desc" as const } }
    };
  }

  private async assertProductOwner(user: JwtUser, productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { seller: true }
    });
    if (!product) throw new NotFoundException("Product not found.");
    if (product.tenantId !== user.tenantId) throw new ForbiddenException("Wrong tenant.");
    if (this.isAdmin(user)) return product;
    if (product.seller.userId !== user.sub) throw new ForbiddenException("Only the seller can modify this product.");
    return product;
  }

  private async ensureProductTenant(tenantId: string, productId: string) {
    const product = await this.prisma.product.findFirst({ where: { id: productId, tenantId } });
    if (!product) throw new NotFoundException("Product not found.");
  }

  private async resolveTenantId(tenantId?: string) {
    if (tenantId) return tenantId;

    const slug = this.config.get<string>("DEFAULT_TENANT_SLUG", "kenya");
    const tenant = await this.prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) throw new NotFoundException("Default tenant not found.");
    return tenant.id;
  }

  private async firstTenantSeller(tenantId: string) {
    const seller = await this.prisma.seller.findFirst({ where: { tenantId } });
    if (!seller) throw new ForbiddenException("No seller profile exists for this tenant.");
    return seller.id;
  }

  private isAdmin(user: JwtUser) {
    return user.roles.includes(Role.ADMIN) || user.roles.includes(Role.SUPER_ADMIN);
  }

  private async uniqueSlug(tenantId: string, title: string, excludeId?: string) {
    const base = this.slugify(title);
    let slug = base;
    let index = 2;
    while (
      await this.prisma.product.findFirst({
        where: {
          tenantId,
          slug,
          id: excludeId ? { not: excludeId } : undefined
        }
      })
    ) {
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
