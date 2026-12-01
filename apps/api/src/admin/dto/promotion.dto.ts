import { PartialType } from '@nestjs/mapped-types';
import { TypeReduction } from '@prisma/client';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { SERVICES_PROMO } from '../../promotions/dto/verifier-promotion.dto';

// F-ADM-11 (rules decided 2026-12-01). `null` clears an optional field on
// update: ValidateIf skips validation for it.
export class CreatePromotionDto {
  /** Letters, digits, - and _; stored upper-case. */
  @IsString()
  @Matches(/^[A-Za-z0-9_-]{3,20}$/, {
    message: 'Le code fait 3 à 20 caractères : lettres, chiffres, - ou _.',
  })
  code!: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  description?: string | null;

  @IsEnum(TypeReduction)
  typeReduction!: TypeReduction;

  /** Required for `pourcentage`. */
  @ValidateIf(
    (dto: CreatePromotionDto) =>
      dto.typeReduction === TypeReduction.pourcentage ||
      dto.valeurPourcentage != null,
  )
  @IsInt()
  @Min(1)
  @Max(100)
  valeurPourcentage?: number | null;

  @ValidateIf((_, value) => value != null)
  @IsNumber()
  @IsPositive()
  plafond?: number | null;

  /** Null or absent: every service. */
  @ValidateIf((_, value) => value != null)
  @IsIn(SERVICES_PROMO)
  typeService?: (typeof SERVICES_PROMO)[number] | null;

  /** Restaurant paying the discount; the code then only works there (Repas). */
  @ValidateIf((_, value) => value != null)
  @IsString()
  partenaireId?: string | null;

  @ValidateIf((_, value) => value != null)
  @IsNumber()
  @IsPositive()
  montantMinimum?: number | null;

  @ValidateIf((_, value) => value != null)
  @IsDateString()
  debutAt?: string | null;

  @ValidateIf((_, value) => value != null)
  @IsDateString()
  finAt?: string | null;

  @IsOptional()
  @IsBoolean()
  actif?: boolean;
}

export class UpdatePromotionDto extends PartialType(CreatePromotionDto) {}
