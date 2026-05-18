import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ConversationType } from "@prisma/client";
import { ArrayMinSize, IsArray, IsEnum, IsOptional, IsString, IsUUID } from "class-validator";

export class CreateConversationDto {
  @ApiProperty({ enum: ConversationType })
  @IsEnum(ConversationType)
  type: ConversationType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID(undefined, { each: true })
  memberIds: string[];
}
