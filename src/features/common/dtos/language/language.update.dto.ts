import { IsBoolean, IsString, MaxLength, ValidateIf } from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";

export class LanguageUpdateDto {
  @IsString()
  @MaxLength(64)
  @ValidateIf((_object, value) => value !== undefined)
  @ApiPropertyOptional()
  title?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(64)
  @ApiPropertyOptional()
  nativeTitle?: string;

  @IsString()
  @MaxLength(8)
  @ValidateIf((_object, value) => value !== undefined)
  @ApiPropertyOptional()
  shortCode?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  @ApiPropertyOptional()
  isRtl?: boolean;
}
