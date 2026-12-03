import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";

export class UpdateDictionaryDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(128)
  @ApiPropertyOptional()
  title?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  description?: string | null;

  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  sourceLanguageId?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  targetLanguageId?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  @ApiPropertyOptional()
  isActive?: boolean;
}
