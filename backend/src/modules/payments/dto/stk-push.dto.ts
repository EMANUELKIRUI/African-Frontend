import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { PaymentPurpose } from "@prisma/client";
import { IsEnum, IsNumber, IsOptional, IsPhoneNumber, IsString, Min } from "class-validator";

export class StkPushDto {
  @ApiProperty({ example: "+254700000000" })
  @IsPhoneNumber()
  phone: string;

  @ApiProperty({ example: 2500 })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiPropertyOptional({ enum: PaymentPurpose, default: PaymentPurpose.WALLET_TOP_UP })
  @IsOptional()
  @IsEnum(PaymentPurpose)
  purpose?: PaymentPurpose;

  @ApiPropertyOptional({ description: "Optional product, booking, or invoice reference." })
  @IsOptional()
  @IsString()
  reference?: string;
}
