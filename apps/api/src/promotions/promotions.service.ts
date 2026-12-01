import { BadRequestException, Injectable } from '@nestjs/common';
import type { Promotion, TypeService } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  calculerReduction,
  motifRefus,
  type ContexteCommande,
  type ReglePromotion,
} from './reduction';

/** Fields copied onto the Commande when a code is applied. */
export interface PromotionAppliquee {
  promotionId: string;
  codePromo: string;
  montantReduction: number;
  reductionPartenaire: number;
}

export function normaliserCode(code: string): string {
  return code.trim().toUpperCase();
}

export function versRegle(promotion: Promotion): ReglePromotion {
  return {
    typeReduction: promotion.typeReduction,
    valeurPourcentage: promotion.valeurPourcentage,
    plafond: promotion.plafond != null ? Number(promotion.plafond) : null,
    typeService: promotion.typeService,
    partenaireId: promotion.partenaireId,
    montantMinimum:
      promotion.montantMinimum != null
        ? Number(promotion.montantMinimum)
        : null,
    debutAt: promotion.debutAt,
    finAt: promotion.finAt,
    actif: promotion.actif,
  };
}

@Injectable()
export class PromotionsService {
  constructor(private readonly prisma: PrismaService) {}

  private async trouver(code: string): Promise<Promotion> {
    const promotion = await this.prisma.promotion.findUnique({
      where: { code: normaliserCode(code) },
    });
    if (!promotion) throw new BadRequestException('Code promo inconnu.');
    return promotion;
  }

  /**
   * Client preview (before the order exists): checks everything but the
   * minimum amount, which depends on the cart, and returns the rule so the
   * client can show the discount. The order creation checks again.
   */
  async verifier(
    code: string,
    typeService: TypeService,
    partenaireId: string | null,
  ) {
    const promotion = await this.trouver(code);
    const regle = versRegle(promotion);
    const motif = motifRefus(
      { ...regle, montantMinimum: null },
      { typeService, partenaireId, base: 0, fraisLivraison: 0 },
      new Date(),
    );
    if (motif) throw new BadRequestException(motif);
    return {
      code: promotion.code,
      description: promotion.description,
      typeReduction: regle.typeReduction,
      valeurPourcentage: regle.valeurPourcentage,
      plafond: regle.plafond,
      montantMinimum: regle.montantMinimum,
    };
  }

  /** At order creation: validates the code and computes the discount, or throws. */
  async appliquer(
    code: string,
    contexte: ContexteCommande,
  ): Promise<PromotionAppliquee> {
    const promotion = await this.trouver(code);
    const regle = versRegle(promotion);
    const motif = motifRefus(regle, contexte, new Date());
    if (motif) throw new BadRequestException(motif);
    const reduction = calculerReduction(regle, contexte);
    return {
      promotionId: promotion.id,
      codePromo: promotion.code,
      montantReduction: reduction.montant,
      reductionPartenaire: reduction.partPartenaire,
    };
  }
}
