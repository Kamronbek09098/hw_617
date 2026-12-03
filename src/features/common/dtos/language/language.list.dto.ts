import { Expose } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";

export class LanguageListDto {
  @Expose()
  @ApiProperty()
  id: number;

  @Expose()
  @ApiProperty()
  title: string;

  @Expose()
  @ApiProperty()
  nativeTitle: string;

  @Expose()
  @ApiProperty()
  shortCode: string;

  @Expose()
  @ApiProperty()
  isRtl: boolean;
}
