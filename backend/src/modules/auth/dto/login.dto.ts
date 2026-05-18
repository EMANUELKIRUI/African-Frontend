import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsPhoneNumber, IsString, MinLength } from "class-validator";

export class LoginDto {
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
