import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { TypeService } from '@prisma/client';

export const SERVICES_PROMO = [
  TypeService.repas,
  TypeService.colis,
  TypeService.courses_express,
] as const;

export class VerifierPromotionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  code!: string;

  @IsIn(SERVICES_PROMO)
  typeService!: (typeof SERVICES_PROMO)[number];

  /** Repas: the restaurant of the cart. */
  @IsOptional()
  @IsString()
  partenaireId?: string;
}
