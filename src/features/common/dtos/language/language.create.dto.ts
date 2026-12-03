import { IsBoolean, IsString, MaxLength, ValidateIf } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class LanguageCreateDto {
  @IsString()
  @MaxLength(64)
  @ApiProperty()
  title: string;

  @IsString()
  @MaxLength(64)
  @ApiProperty()
  nativeTitle: string;

  @IsString()
  @MaxLength(8)
  @ApiProperty()
  shortCode: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  @ApiPropertyOptional({ default: false })
  isRtl?: boolean;
}
