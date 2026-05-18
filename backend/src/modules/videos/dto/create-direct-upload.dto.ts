import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsOptional, Max, Min } from "class-validator";

export class CreateDirectUploadDto {
  @ApiPropertyOptional({ default: 120, maximum: 600 })
  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(600)
  maxDurationSeconds = 120;
}
