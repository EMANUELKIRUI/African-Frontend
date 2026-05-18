import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { LivestreamStatus, VideoInteractionType, VideoStatus } from "@prisma/client";
import { JwtUser } from "../../common/types/jwt-user.type";
import { PrismaService } from "../../prisma/prisma.service";
import { CloudflareStreamService } from "./cloudflare-stream.service";
import { CreateLivestreamDto } from "./dto/create-livestream.dto";
import { CreateDirectUploadDto } from "./dto/create-direct-upload.dto";
import { CreateVideoDto } from "./dto/create-video.dto";
import { PinLivestreamProductDto } from "./dto/pin-livestream-product.dto";
import { VideoFeedQueryDto } from "./dto/video-feed-query.dto";
import { VideoInteractionDto } from "./dto/video-interaction.dto";
import { VideoRecommendationsService } from "./video-recommendations.service";

@Injectable()
export class VideosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly recommendations: VideoRecommendationsService,
    private readonly cloudflare: CloudflareStreamService
  ) {}

  async getFeed(user: JwtUser, query: VideoFeedQueryDto) {
    const items = await this.recommendations.getForUser(user, query);
    return {
      items: items.map((item) => this.withDelivery(item)),
      nextCursor: items.at(-1)?.createdAt?.toISOString() ?? null,
      delivery: {
        provider: "Cloudflare Stream",
        playback: "Use HLS/DASH adaptive playback URLs from streamUid for optimized vertical video delivery."
      }
    };
  }

  async getTrending(user: JwtUser, query: VideoFeedQueryDto) {
    const items = await this.prisma.shortVideo.findMany({
      where: {
        tenantId: user.tenantId,
        status: VideoStatus.PUBLISHED,
        createdAt: query.cursor ? { lt: new Date(query.cursor) } : undefined
      },
      include: {
        creator: true,
        product: true
      },
      orderBy: [{ score: "desc" }, { createdAt: "desc" }],
      take: query.limit
    });
    return {
      items: items.map((item) => this.withDelivery(item)),
      nextCursor: items.at(-1)?.createdAt?.toISOString() ?? null
    };
  }

  createVideo(user: JwtUser, dto: CreateVideoDto) {
    return this.prisma.shortVideo.create({
      data: {
        tenantId: user.tenantId,
        creatorId: user.sub,
        productId: dto.productId,
        caption: dto.caption,
        streamUid: dto.streamUid,
        videoUrl: dto.videoUrl,
        thumbnailUrl: dto.thumbnailUrl,
        status: dto.status || VideoStatus.PROCESSING
      }
    });
  }

  createDirectUpload(dto: CreateDirectUploadDto) {
    return this.cloudflare.createDirectUpload(dto.maxDurationSeconds);
  }

  async interact(user: JwtUser, videoId: string, dto: VideoInteractionDto) {
    await this.ensureVideoTenant(user, videoId);
    const interaction = await this.prisma.videoInteraction.create({
      data: {
        videoId,
        userId: user.sub,
        type: dto.type,
        body: dto.body
      }
    });
    await this.bumpScore(videoId, dto.type);
    return interaction;
  }

  followCreator(user: JwtUser, creatorId: string) {
    if (creatorId === user.sub) throw new ForbiddenException("You cannot follow yourself.");
    return this.prisma.follow.upsert({
      where: { followerId_followingId: { followerId: user.sub, followingId: creatorId } },
      update: {},
      create: { followerId: user.sub, followingId: creatorId }
    });
  }

  async unfollowCreator(user: JwtUser, creatorId: string) {
    await this.prisma.follow.deleteMany({
      where: { followerId: user.sub, followingId: creatorId }
    });
    return { success: true };
  }

  createLivestream(user: JwtUser, dto: CreateLivestreamDto) {
    return this.prisma.livestream.create({
      data: {
        tenantId: user.tenantId,
        hostId: user.sub,
        title: dto.title,
        streamUid: dto.streamUid,
        playbackUrl: dto.playbackUrl,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined
      }
    });
  }

  async updateLivestreamStatus(user: JwtUser, livestreamId: string, status: "LIVE" | "ENDED") {
    const livestream = await this.assertLivestreamHost(user, livestreamId);
    return this.prisma.livestream.update({
      where: { id: livestream.id },
      data: {
        status: status as LivestreamStatus,
        startedAt: status === "LIVE" ? new Date() : livestream.startedAt,
        endedAt: status === "ENDED" ? new Date() : undefined
      }
    });
  }

  async pinProduct(user: JwtUser, livestreamId: string, dto: PinLivestreamProductDto) {
    await this.assertLivestreamHost(user, livestreamId);
    return this.prisma.livestreamProduct.upsert({
      where: {
        livestreamId_productId: {
          livestreamId,
          productId: dto.productId
        }
      },
      create: {
        livestreamId,
        productId: dto.productId,
        pinned: dto.pinned ?? true
      },
      update: {
        pinned: dto.pinned ?? true
      }
    });
  }

  private async ensureVideoTenant(user: JwtUser, videoId: string) {
    const video = await this.prisma.shortVideo.findFirst({
      where: { id: videoId, tenantId: user.tenantId }
    });
    if (!video) throw new NotFoundException("Video not found.");
    return video;
  }

  private async assertLivestreamHost(user: JwtUser, livestreamId: string) {
    const livestream = await this.prisma.livestream.findFirst({
      where: { id: livestreamId, tenantId: user.tenantId }
    });
    if (!livestream) throw new NotFoundException("Livestream not found.");
    if (livestream.hostId !== user.sub) throw new ForbiddenException("Only the host can update this livestream.");
    return livestream;
  }

  private bumpScore(videoId: string, type: VideoInteractionType) {
    const weights = {
      [VideoInteractionType.VIEW]: 0.1,
      [VideoInteractionType.LIKE]: 2,
      [VideoInteractionType.COMMENT]: 4,
      [VideoInteractionType.SHARE]: 6,
      [VideoInteractionType.SAVE]: 3
    };

    return this.prisma.shortVideo.update({
      where: { id: videoId },
      data: {
        score: {
          increment: weights[type]
        }
      }
    });
  }

  private withDelivery<T extends { streamUid?: string | null; videoUrl: string; thumbnailUrl?: string | null }>(
    video: T
  ) {
    const playback = this.cloudflare.getPlaybackUrls(video.streamUid);
    return {
      ...video,
      playback: {
        hls: playback?.hls ?? video.videoUrl,
        dash: playback?.dash ?? null,
        thumbnail: video.thumbnailUrl ?? playback?.thumbnail ?? null
      }
    };
  }
}
