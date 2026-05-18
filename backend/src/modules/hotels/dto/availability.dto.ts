import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsBoolean, IsDateString, IsInt, IsNumber, IsOptional, ValidateNested, Min } from "class-validator";

export class AvailabilityDayDto {
  @ApiProperty()
  @IsDateString()
  date: string;

  @ApiProperty({ example: 4 })
  @IsInt()
  @Min(0)
  availableRooms: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  priceOverride?: number;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  closed?: boolean;
}

export class UpsertAvailabilityDto {
  @ApiProperty({ type: [AvailabilityDayDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AvailabilityDayDto)
  days: AvailabilityDayDto[];
}

export class AvailabilityQueryDto {
  @ApiProperty()
  @IsDateString()
  startDate: string;

  @ApiProperty()
  @IsDateString()
  endDate: string;
}
