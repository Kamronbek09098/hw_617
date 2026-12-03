import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean } from "class-validator";

export class UserPermissionRequest {
  @ApiProperty()
  @IsBoolean()
  isAllowed: boolean;
}
