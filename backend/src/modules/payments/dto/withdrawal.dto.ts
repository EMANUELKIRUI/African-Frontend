import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsNumber, IsOptional, IsPhoneNumber, IsString, Min } from "class-validator";

export class WithdrawalDto {
  @ApiProperty({ example: 5000 })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiProperty({ example: "+254700000000" })
  @IsPhoneNumber()
  phone: string;

  @ApiPropertyOptional({ example: "KES" })
  @IsOptional()
  @IsString()
  currency?: string;
}
