import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";

export class CreatePartOfSpeechDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty()
  languageId: number;

  @IsString()
  @MaxLength(64)
  @ApiProperty()
  title: string;

  @IsOptional()
  @IsString()
  @MaxLength(16)
  @ApiPropertyOptional()
  shortTitle?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  description?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1 })
  position?: number;
}
