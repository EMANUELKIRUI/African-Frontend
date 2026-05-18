import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { JwtUser } from "../../common/types/jwt-user.type";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { CreateLivestreamDto } from "./dto/create-livestream.dto";
import { CreateDirectUploadDto } from "./dto/create-direct-upload.dto";
import { CreateVideoDto } from "./dto/create-video.dto";
import { PinLivestreamProductDto } from "./dto/pin-livestream-product.dto";
import { VideoFeedQueryDto } from "./dto/video-feed-query.dto";
import { VideoInteractionDto } from "./dto/video-interaction.dto";
import { VideosService } from "./videos.service";

@ApiBearerAuth()
@ApiTags("videos")
@UseGuards(JwtAuthGuard)
@Controller("videos")
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @Get("feed")
  getFeed(@CurrentUser() user: JwtUser, @Query() query: VideoFeedQueryDto) {
    return this.videosService.getFeed(user, query);
  }

  @Get("trending")
  getTrending(@CurrentUser() user: JwtUser, @Query() query: VideoFeedQueryDto) {
    return this.videosService.getTrending(user, query);
  }

  @Post()
  createVideo(@CurrentUser() user: JwtUser, @Body() dto: CreateVideoDto) {
    return this.videosService.createVideo(user, dto);
  }

  @Post("uploads/direct")
  createDirectUpload(@Body() dto: CreateDirectUploadDto) {
    return this.videosService.createDirectUpload(dto);
  }

  @Post(":id/interactions")
  interact(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: VideoInteractionDto) {
    return this.videosService.interact(user, id, dto);
  }

  @Post("creators/:creatorId/follow")
  followCreator(@CurrentUser() user: JwtUser, @Param("creatorId") creatorId: string) {
    return this.videosService.followCreator(user, creatorId);
  }

  @Post("creators/:creatorId/unfollow")
  unfollowCreator(@CurrentUser() user: JwtUser, @Param("creatorId") creatorId: string) {
    return this.videosService.unfollowCreator(user, creatorId);
  }

  @Post("livestreams")
  createLivestream(@CurrentUser() user: JwtUser, @Body() dto: CreateLivestreamDto) {
    return this.videosService.createLivestream(user, dto);
  }

  @Patch("livestreams/:id/start")
  startLivestream(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.videosService.updateLivestreamStatus(user, id, "LIVE");
  }

  @Patch("livestreams/:id/end")
  endLivestream(@CurrentUser() user: JwtUser, @Param("id") id: string) {
    return this.videosService.updateLivestreamStatus(user, id, "ENDED");
  }

  @Post("livestreams/:id/products")
  pinProduct(@CurrentUser() user: JwtUser, @Param("id") id: string, @Body() dto: PinLivestreamProductDto) {
    return this.videosService.pinProduct(user, id, dto);
  }
}
