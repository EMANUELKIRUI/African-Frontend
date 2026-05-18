import { ApiPropertyOptional } from "@nestjs/swagger";
import { HotelStatus } from "@prisma/client";
import { Transform } from "class-transformer";
import { IsEnum, IsNumber, IsOptional, IsString, Max, Min } from "class-validator";

export class HotelQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ enum: HotelStatus })
  @IsOptional()
  @IsEnum(HotelStatus)
  status?: HotelStatus;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Transform(({ value }) => Number(value || 1))
  @IsNumber()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Transform(({ value }) => Number(value || 20))
  @IsNumber()
  @Min(1)
  @Max(100)
  limit = 20;
}
