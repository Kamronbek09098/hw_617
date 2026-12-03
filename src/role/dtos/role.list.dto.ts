import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class RoleListDto {
  @ApiProperty()
  id: number;

  @ApiProperty()
  title: string;

  @ApiPropertyOptional()
  description?: string | null;
}
