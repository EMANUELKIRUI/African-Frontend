import { ApiProperty } from "@nestjs/swagger";
import { VerificationStatus } from "@prisma/client";
import { IsEnum } from "class-validator";

export class UpdateVerificationStatusDto {
  @ApiProperty({ enum: VerificationStatus })
  @IsEnum(VerificationStatus)
  verificationStatus: VerificationStatus;
}
