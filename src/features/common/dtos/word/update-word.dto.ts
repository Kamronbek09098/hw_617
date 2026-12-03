import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsString, MaxLength, Min, ValidateIf } from "class-validator";

export class UpdateWordDto {
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  dictionaryId?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  partOfSpeechId?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(128)
  @ApiPropertyOptional()
  value?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(128)
  @ApiPropertyOptional()
  normalizedValue?: string;
}
