import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { CompanyType } from "@prisma/client";
import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";

export class CreateCompanyDto {
  @ApiProperty({ example: "Urban Makers Ltd" })
  @IsString()
  @MaxLength(160)
  name: string;

  @ApiProperty({ enum: CompanyType, example: CompanyType.SME })
  @IsEnum(CompanyType)
  type: CompanyType;

  @ApiPropertyOptional({ example: "CPR/2026/12345" })
  @IsOptional()
  @IsString()
  registrationNumber?: string;

  @ApiPropertyOptional({ example: "P051234567A" })
  @IsOptional()
  @IsString()
  taxNumber?: string;
}
