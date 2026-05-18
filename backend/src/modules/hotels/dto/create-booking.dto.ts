import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsInt, IsOptional, IsPhoneNumber, IsString, IsUUID, MaxLength, Min } from "class-validator";

export class CreateBookingDto {
  @ApiProperty()
  @IsUUID()
  roomId: string;

  @ApiProperty()
  @IsDateString()
  checkIn: string;

  @ApiProperty()
  @IsDateString()
  checkOut: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  rooms?: number;

  @ApiProperty()
  @IsString()
  contactName: string;

  @ApiProperty()
  @IsPhoneNumber()
  contactPhone: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  promotionCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  specialRequests?: string;
}
