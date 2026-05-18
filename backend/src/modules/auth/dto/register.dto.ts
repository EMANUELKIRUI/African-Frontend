import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEmail, IsOptional, IsPhoneNumber, IsString, MinLength } from "class-validator";

export class RegisterDto {
  @ApiProperty({ example: "Amina Njeri" })
  @IsString()
  fullName: string;

  @ApiPropertyOptional({ example: "amina@sokolink.africa" })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: "+254700000000" })
  @IsPhoneNumber()
  phone: string;

  @ApiProperty({ example: "strong-password-123" })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiPropertyOptional({ example: "kenya" })
  @IsOptional()
  @IsString()
  tenantSlug?: string;
}
