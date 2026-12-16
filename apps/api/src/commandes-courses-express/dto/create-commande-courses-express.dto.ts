import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { ModePaiement } from '@prisma/client';

export class CreateEtapeDto {
  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsString()
  @IsNotEmpty()
  pointDeRepere!: string;

  @IsOptional()
  @IsString()
  adresse?: string;

  /** Neighbourhood of the stop (GET /quartiers): prices the course (Q-28). */
  @IsString()
  @IsNotEmpty()
  quartierId!: string;

  /** Name typed for "Autre quartier". */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  quartier?: string;
}

export class CreateCommandeCoursesExpressDto {
  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsString()
  @IsNotEmpty()
  zoneId!: string;

  @IsEnum(ModePaiement)
  modePaiement!: ModePaiement;

  /** Up to 3 Cloudinary URLs (POST /medias/signature + direct upload). */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(3)
  @IsUrl({ protocols: ['https'] }, { each: true })
  @MaxLength(500, { each: true })
  photoUrls?: string[];

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateEtapeDto)
  etapes!: CreateEtapeDto[];

  /**
   * The course includes a purchase (e.g. a meal from a restaurant outside the
   * catalogue): a livreur prices it before the client pays.
   */
  @IsOptional()
  @IsBoolean()
  avecAchat?: boolean;

  /** Promo code typed by the client (F-ADM-11); checked and priced by the server. */
  @IsOptional()
  @IsString()
  @MaxLength(40)
  codePromo?: string;
}
