import { ApiPropertyOptional } from "@nestjs/swagger";
import { Gender } from "@core/enums/gender.enum";
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from "class-validator";

export class UpdateUserRequest {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(64)
  @ApiPropertyOptional()
  username?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(32)
  @ApiPropertyOptional()
  firstName?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(32)
  @ApiPropertyOptional()
  lastName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  @ApiPropertyOptional()
  profileImage?: string | null;

  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(Gender)
  @ApiPropertyOptional({ enum: Gender })
  gender?: Gender;

  @ValidateIf((_object, value) => value !== undefined)
  @IsDateString({ strict: true })
  @ApiPropertyOptional()
  birthDate?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(32)
  @ApiPropertyOptional()
  phoneNumber?: string;
}
