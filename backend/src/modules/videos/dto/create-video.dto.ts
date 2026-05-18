import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { VideoStatus } from "@prisma/client";
import { IsEnum, IsOptional, IsString, IsUrl, IsUUID, MaxLength } from "class-validator";

export class CreateVideoDto {
  @ApiProperty({ example: "New arrivals from our live market stall." })
  @IsString()
  @MaxLength(2200)
  caption: string;

  @ApiProperty()
  @IsUrl({ require_tld: false })
  videoUrl: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ require_tld: false })
  thumbnailUrl?: string;

  @ApiPropertyOptional({ description: "Cloudflare Stream UID." })
  @IsOptional()
  @IsString()
  streamUid?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  productId?: string;

  @ApiPropertyOptional({ enum: VideoStatus })
  @IsOptional()
  @IsEnum(VideoStatus)
  status?: VideoStatus;
}
