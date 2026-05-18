import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { HotelStatus } from "@prisma/client";
import { IsArray, IsEnum, IsOptional, IsString, IsUrl, IsUUID, MaxLength } from "class-validator";

export class CreateHotelDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  companyId?: string;

  @ApiProperty({ example: "Nairobi Garden Suites" })
  @IsString()
  @MaxLength(180)
  name: string;

  @ApiProperty()
  @IsString()
  @MaxLength(3000)
  description: string;

  @ApiProperty()
  @IsString()
  address: string;

  @ApiProperty({ example: "Nairobi" })
  @IsString()
  city: string;

  @ApiProperty({ example: "Kenya" })
  @IsString()
  country: string;

  @ApiPropertyOptional({ example: ["wifi", "pool", "breakfast"] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  amenities?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsUrl({ require_tld: false }, { each: true })
  images?: string[];

  @ApiPropertyOptional({ enum: HotelStatus })
  @IsOptional()
  @IsEnum(HotelStatus)
  status?: HotelStatus;
}
