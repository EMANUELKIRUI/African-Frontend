import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNumber, IsOptional, IsString, Max, Min } from "class-validator";

export class VideoFeedQueryDto {
  @ApiPropertyOptional({ description: "Cursor for infinite scrolling. Uses createdAt ISO string." })
  @IsOptional()
  @IsString()
  cursor?: string;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Transform(({ value }) => Number(value || 20))
  @IsNumber()
  @Min(1)
  @Max(50)
  limit = 20;
}
