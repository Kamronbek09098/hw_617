import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class PermissionListDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  resource: string;

  @ApiProperty()
  action: string;

  @ApiPropertyOptional()
  description?: string | null;
}
