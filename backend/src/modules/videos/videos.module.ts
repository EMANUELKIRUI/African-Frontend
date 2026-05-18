import { Module } from "@nestjs/common";
import { CloudflareStreamService } from "./cloudflare-stream.service";
import { VideoRecommendationsService } from "./video-recommendations.service";
import { VideosController } from "./videos.controller";
import { VideosService } from "./videos.service";

@Module({
  controllers: [VideosController],
  providers: [VideosService, VideoRecommendationsService, CloudflareStreamService],
  exports: [VideosService, VideoRecommendationsService, CloudflareStreamService]
})
export class VideosModule {}
