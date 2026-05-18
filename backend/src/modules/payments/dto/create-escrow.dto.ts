import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNumber, IsOptional, IsString, IsUUID, Min } from "class-validator";

export class CreateEscrowDto {
  @ApiProperty()
  @IsUUID()
  sellerId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  productId?: string;

  @ApiProperty({ example: 12000 })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiPropertyOptional({ example: "KES" })
  @IsOptional()
  @IsString()
  currency?: string;
}
