import {
  Allow,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { RegisterCommand } from "./register.command";
import { Gender } from "@core/enums/gender.enum";

export class RegisterRequest {
  @IsString()
  @MaxLength(64)
  @ApiProperty()
  username: string;

  @IsString()
  @MaxLength(32)
  @ApiProperty()
  firstName: string;

  @IsString()
  @MaxLength(32)
  @ApiProperty()
  lastName: string;

  @IsOptional()
  @IsString()
  @MaxLength(256)
  @ApiPropertyOptional()
  profileImage?: string;

  @IsEnum(Gender)
  @ApiProperty({ enum: Gender })
  gender: Gender;

  @IsDateString({ strict: true })
  @ApiProperty({ example: "2000-01-31" })
  birthDate: string;

  @IsString()
  @MaxLength(128)
  @ApiProperty()
  password: string;

  @IsString()
  @MaxLength(32)
  @ApiProperty()
  phoneNumber: string;

  @Allow()
  toCommand = () => new RegisterCommand(this);
}
