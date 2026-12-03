import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsString, Min } from "class-validator";

export class CreateExampleDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty()
  meaningId: number;

  @IsString()
  @ApiProperty()
  value: string;

  @IsString()
  @ApiProperty()
  usage: string;
}
