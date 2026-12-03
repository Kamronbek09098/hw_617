import { ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from "class-validator";

export class UpdatePermissionRequest {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @MaxLength(32)
  @ApiPropertyOptional()
  resource?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @Matches(/^[a-z][a-z0-9-]*$/)
  @MaxLength(32)
  @ApiPropertyOptional()
  action?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  description?: string | null;
}
