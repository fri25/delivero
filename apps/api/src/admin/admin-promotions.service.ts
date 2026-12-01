import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Prisma,
  TypePartenaire,
  TypeReduction,
  TypeService,
  type Promotion,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { normaliserCode } from '../promotions/promotions.service';
import { CreatePromotionDto, UpdatePromotionDto } from './dto/promotion.dto';

const PROMOTION_INCLUDE = {
  partenaire: { select: { id: true, nom: true } },
  _count: { select: { commandes: true } },
} satisfies Prisma.PromotionInclude;

/** F-ADM-11: promo codes managed from the back-office. */
@Injectable()
export class AdminPromotionsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.promotion.findMany({
      include: PROMOTION_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreatePromotionDto) {
    const code = normaliserCode(dto.code);
    if (await this.prisma.promotion.findUnique({ where: { code } })) {
      throw new ConflictException('Un code promo identique existe déjà.');
    }
    const data = await this.valider(dto, null);
    return this.prisma.promotion.create({
      data: { ...data, code } as Prisma.PromotionUncheckedCreateInput,
      include: PROMOTION_INCLUDE,
    });
  }

  async update(id: string, dto: UpdatePromotionDto) {
    const existante = await this.prisma.promotion.findUnique({ where: { id } });
    if (!existante) throw new NotFoundException('Code promo introuvable.');
    // The code is what clients typed on past orders: it never changes.
    if (dto.code !== undefined && normaliserCode(dto.code) !== existante.code) {
      throw new BadRequestException(
        'Le code lui-même ne peut pas être modifié : créez-en un nouveau.',
      );
    }
    const data = await this.valider(dto, existante);
    return this.prisma.promotion.update({
      where: { id },
      data,
      include: PROMOTION_INCLUDE,
    });
  }

  /** Merges with the stored code, checks the whole result, returns the columns to write. */
  private async valider(
    dto: UpdatePromotionDto,
    existante: Promotion | null,
  ): Promise<Prisma.PromotionUncheckedUpdateInput> {
    const pick = <K extends keyof UpdatePromotionDto & keyof Promotion>(
      cle: K,
    ) => (dto[cle] !== undefined ? dto[cle] : existante?.[cle]);

    const typeReduction = pick('typeReduction') as TypeReduction;
    const partenaireId = pick('partenaireId') ?? null;
    let typeService = pick('typeService') ?? null;
    const valeurPourcentage =
      typeReduction === TypeReduction.pourcentage
        ? (pick('valeurPourcentage') ?? null)
        : null;
    if (typeReduction === TypeReduction.pourcentage && !valeurPourcentage) {
      throw new BadRequestException('Indiquez le pourcentage de réduction.');
    }

    if (partenaireId) {
      const restaurant = await this.prisma.partenaire.findFirst({
        where: { id: partenaireId, type: TypePartenaire.restaurant },
      });
      if (!restaurant) throw new BadRequestException('Restaurant introuvable.');
      if (typeService && typeService !== TypeService.repas) {
        throw new BadRequestException(
          'Un code payé par un restaurant ne vaut que pour le service Repas.',
        );
      }
      typeService = TypeService.repas;
    }

    const debutAt = pick('debutAt');
    const finAt = pick('finAt');
    const debut = debutAt ? new Date(debutAt) : null;
    const fin = finAt ? new Date(finAt) : null;
    if (debut && fin && fin <= debut) {
      throw new BadRequestException(
        'La date de fin doit être après la date de début.',
      );
    }

    return {
      description:
        dto.description !== undefined
          ? dto.description?.trim() || null
          : undefined,
      typeReduction,
      valeurPourcentage,
      // A cap only makes sense on a percentage.
      plafond:
        typeReduction === TypeReduction.pourcentage
          ? (pick('plafond') ?? null)
          : null,
      typeService,
      partenaireId,
      montantMinimum: pick('montantMinimum') ?? null,
      debutAt: debut,
      finAt: fin,
      actif: dto.actif,
    };
  }
}
