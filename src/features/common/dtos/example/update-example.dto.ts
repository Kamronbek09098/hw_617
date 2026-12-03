import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsString, Min, ValidateIf } from "class-validator";

export class UpdateExampleDto {
  @ValidateIf((_object, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  meaningId?: number;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @ApiPropertyOptional()
  value?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @ApiPropertyOptional()
  usage?: string;
}
