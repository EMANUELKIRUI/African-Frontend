import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { VideoInteractionType } from "@prisma/client";
import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";

export class VideoInteractionDto {
  @ApiProperty({ enum: VideoInteractionType })
  @IsEnum(VideoInteractionType)
  type: VideoInteractionType;

  @ApiPropertyOptional({ description: "Comment body when type is COMMENT." })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  body?: string;
}
