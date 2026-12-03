import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";

export class UpdatePartOfSpeechDto {
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  languageId?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(64)
  @ApiPropertyOptional()
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  @ApiPropertyOptional()
  shortTitle?: string | null;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  description?: string | null;

  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  position?: number;
}
