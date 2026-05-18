import { ApiProperty } from "@nestjs/swagger";
import { PromotionType } from "@prisma/client";
import { IsDateString, IsEnum, IsNumber, IsString, Min } from "class-validator";

export class CreatePromotionDto {
  @ApiProperty({ example: "WEEKEND20" })
  @IsString()
  code: string;

  @ApiProperty({ enum: PromotionType })
  @IsEnum(PromotionType)
  type: PromotionType;

  @ApiProperty({ example: 20 })
  @IsNumber()
  @Min(0)
  value: number;

  @ApiProperty()
  @IsDateString()
  startsAt: string;

  @ApiProperty()
  @IsDateString()
  endsAt: string;
}
