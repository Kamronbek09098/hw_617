import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsString, MaxLength, Min } from "class-validator";

export class CreateWordDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty()
  dictionaryId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @ApiProperty()
  partOfSpeechId: number;

  @IsString()
  @MaxLength(128)
  @ApiProperty()
  value: string;

  @IsString()
  @MaxLength(128)
  @ApiProperty()
  normalizedValue: string;
}
