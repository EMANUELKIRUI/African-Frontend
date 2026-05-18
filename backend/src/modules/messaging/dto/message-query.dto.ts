import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNumber, IsOptional, Max, Min } from "class-validator";

export class MessageQueryDto {
  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @Transform(({ value }) => Number(value || 50))
  @IsNumber()
  @Min(1)
  @Max(100)
  limit = 50;

  @ApiPropertyOptional({ description: "Cursor message offset for simple pagination." })
  @IsOptional()
  @Transform(({ value }) => Number(value || 0))
  @IsNumber()
  @Min(0)
  offset = 0;
}
