import { CefrLevel } from "@/core/enums/cefr-level.enum";
import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateIf,
} from "class-validator";

export class UpdateMeaningDto {
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  wordId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  @ApiPropertyOptional()
  shortValue?: string | null;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @ApiPropertyOptional()
  value?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  normalizedValue?: string | null;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  notes?: string | null;

  @IsOptional()
  @IsEnum(CefrLevel)
  @ApiPropertyOptional({ enum: CefrLevel })
  cefrLevel?: CefrLevel | null;

  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  position?: number;
}
