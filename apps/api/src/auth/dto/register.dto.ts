import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { TelephoneBenin } from '../../common/validators/telephone-benin.decorator';

export class RegisterDto {
  @TelephoneBenin()
  telephone!: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsString()
  @MinLength(8)
  motDePasse!: string;

  @IsString()
  @IsNotEmpty()
  nom!: string;
}
