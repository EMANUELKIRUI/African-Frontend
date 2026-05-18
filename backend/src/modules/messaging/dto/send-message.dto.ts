import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { MessageType } from "@prisma/client";
import { IsEnum, IsInt, IsObject, IsOptional, IsString, IsUrl, MaxLength, Min } from "class-validator";

export class SendMessageDto {
  @ApiProperty({ enum: MessageType, default: MessageType.TEXT })
  @IsEnum(MessageType)
  type: MessageType = MessageType.TEXT;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  body?: string;

  @ApiPropertyOptional({ description: "S3 or CDN URL for image, video, voice note, or file." })
  @IsOptional()
  @IsUrl({ require_tld: false })
  mediaUrl?: string;

  @ApiPropertyOptional({ example: 18 })
  @IsOptional()
  @IsInt()
  @Min(1)
  durationSeconds?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
