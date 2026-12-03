import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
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

export class CreateDictionaryDto {
  @IsString()
  @MaxLength(128)
  @ApiProperty()
  title: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  description?: string | null;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty()
  sourceLanguageId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty()
  targetLanguageId: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean()
  @ApiPropertyOptional({ default: false })
  isActive?: boolean;
}
