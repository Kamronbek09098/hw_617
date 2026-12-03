import { CefrLevel } from "@/core/enums/cefr-level.enum";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from "class-validator";

export class CreateMeaningDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty()
  wordId: number;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  @ApiPropertyOptional()
  shortValue?: string | null;

  @IsString()
  @ApiProperty()
  value: string;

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

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional({ default: 1 })
  position?: number;
}
