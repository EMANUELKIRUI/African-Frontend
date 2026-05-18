import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength } from "class-validator";

export class CreateSellerDto {
  @ApiProperty({ example: "Amina Deals" })
  @IsString()
  @MaxLength(120)
  displayName: string;

  @ApiPropertyOptional({ example: "Verified electronics and home goods seller." })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;
}
