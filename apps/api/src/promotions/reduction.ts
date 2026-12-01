import type { TypeReduction, TypeService } from '@prisma/client';

// Promo code maths (F-ADM-11, rules decided by the user on 2026-12-01). Pure
// functions: PromotionsService loads the code, these say whether it applies
// and how much it takes off. Mirrored in apps/client/src/lib/promotion.ts for
// the preview — the server always recomputes.

export interface ReglePromotion {
  typeReduction: TypeReduction;
  /** 1-100, `pourcentage` only. */
  valeurPourcentage: number | null;
  /** Cap of a percentage discount, FCFA. */
  plafond: number | null;
  /** Null: every service. */
  typeService: TypeService | null;
  /** Restaurant paying the discount (the code only works there). */
  partenaireId: string | null;
  montantMinimum: number | null;
  debutAt: Date | null;
  finAt: Date | null;
  actif: boolean;
}

export interface ContexteCommande {
  typeService: TypeService;
  /** Repas: the restaurant of the order. */
  partenaireId: string | null;
  /**
   * Amount the percentage and the minimum apply to: Repas = the dishes
   * (sousTotal); Colis / Courses express = the price of the delivery.
   */
  base: number;
  /** Delivery fee waived by `livraison_offerte`: Repas = fraisLivraison; others = the price. */
  fraisLivraison: number;
}

export interface Reduction {
  montant: number;
  /** Part paid by the restaurant (partenaireId set); the rest is ChapExpress's. */
  partPartenaire: number;
}

/** Why a code does not apply, in French for the client; null when it applies. */
export function motifRefus(
  regle: ReglePromotion,
  contexte: ContexteCommande,
  maintenant: Date,
): string | null {
  if (!regle.actif) return 'Ce code promo n’est plus actif.';
  if (regle.debutAt && maintenant < regle.debutAt) {
    return 'Ce code promo n’est pas encore valable.';
  }
  if (regle.finAt && maintenant > regle.finAt) {
    return 'Ce code promo a expiré.';
  }
  if (regle.typeService && regle.typeService !== contexte.typeService) {
    return 'Ce code promo ne s’applique pas à ce service.';
  }
  if (regle.partenaireId && regle.partenaireId !== contexte.partenaireId) {
    return 'Ce code promo n’est valable que dans un autre restaurant.';
  }
  if (regle.montantMinimum != null && contexte.base < regle.montantMinimum) {
    return `Ce code promo est valable dès ${Math.round(regle.montantMinimum)} FCFA de commande.`;
  }
  return null;
}

/** Amount taken off, never more than what it applies to. Assumes motifRefus === null. */
export function calculerReduction(
  regle: ReglePromotion,
  contexte: ContexteCommande,
): Reduction {
  let montant = 0;
  if (regle.typeReduction === 'pourcentage') {
    const pourcentage = Math.min(
      100,
      Math.max(0, regle.valeurPourcentage ?? 0),
    );
    montant = Math.round((contexte.base * pourcentage) / 100);
    if (regle.plafond != null)
      montant = Math.min(montant, Math.round(regle.plafond));
    montant = Math.min(montant, contexte.base);
  } else {
    montant = Math.round(contexte.fraisLivraison);
  }
  montant = Math.max(0, montant);
  return { montant, partPartenaire: regle.partenaireId ? montant : 0 };
}
