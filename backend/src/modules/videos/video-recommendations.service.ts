import { Injectable } from "@nestjs/common";
import { VideoStatus } from "@prisma/client";
import { JwtUser } from "../../common/types/jwt-user.type";
import { PrismaService } from "../../prisma/prisma.service";
import { VideoFeedQueryDto } from "./dto/video-feed-query.dto";

@Injectable()
export class VideoRecommendationsService {
  constructor(private readonly prisma: PrismaService) {}

  async getForUser(user: JwtUser, query: VideoFeedQueryDto) {
    const followedCreatorIds = await this.prisma.follow
      .findMany({
        where: { followerId: user.sub },
        select: { followingId: true }
      })
      .then((rows) => rows.map((row) => row.followingId));

    const videos = await this.prisma.shortVideo.findMany({
      where: {
        tenantId: user.tenantId,
        status: VideoStatus.PUBLISHED,
        createdAt: query.cursor ? { lt: new Date(query.cursor) } : undefined
      },
      include: {
        creator: true,
        product: { include: { media: true } },
        interactions: { take: 5, orderBy: { createdAt: "desc" } }
      },
      orderBy: [{ score: "desc" }, { createdAt: "desc" }],
      take: query.limit * 2
    });

    return videos
      .sort((a, b) => {
        const aFollowed = followedCreatorIds.includes(a.creatorId) ? 1 : 0;
        const bFollowed = followedCreatorIds.includes(b.creatorId) ? 1 : 0;
        if (aFollowed !== bFollowed) return bFollowed - aFollowed;
        return Number(b.score) - Number(a.score);
      })
      .slice(0, query.limit);
  }
}
