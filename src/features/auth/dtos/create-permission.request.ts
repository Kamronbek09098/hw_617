import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, Matches, MaxLength } from "class-validator";

export class CreatePermissionRequest {
  @ApiProperty({ example: "category" })
  @IsString()
  @MaxLength(32)
  resource: string;

  @ApiProperty({ example: "create" })
  @IsString()
  @Matches(/^[a-z][a-z0-9-]*$/)
  @MaxLength(32)
  action: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}
