// Promo code preview (F-ADM-11). Mirror of apps/api/src/promotions/reduction.ts
// (calculerReduction + the minimum check): the server recomputes on order
// creation, this only shows the client what to expect.

export interface PromotionVerifiee {
  code: string;
  description: string | null;
  typeReduction: 'pourcentage' | 'livraison_offerte';
  valeurPourcentage: number | null;
  plafond: number | null;
  montantMinimum: number | null;
}

export interface ApercuReduction {
  /** FCFA taken off, 0 when it does not apply (yet). */
  montant: number;
  /** Set when the cart is below the code's minimum. */
  motif: string | null;
}

/**
 * `base`: what the percentage and the minimum apply to (Repas: the dishes;
 * Colis / Courses express: the price). `fraisLivraison`: what free delivery
 * waives (Repas: the delivery fee; others: the price).
 */
export function apercuReduction(promo: PromotionVerifiee, base: number, fraisLivraison: number): ApercuReduction {
  if (promo.montantMinimum != null && base < promo.montantMinimum) {
    return {
      montant: 0,
      motif: `Valable dès ${Math.round(promo.montantMinimum)} FCFA de commande.`,
    };
  }
  let montant: number;
  if (promo.typeReduction === 'pourcentage') {
    const pourcentage = Math.min(100, Math.max(0, promo.valeurPourcentage ?? 0));
    montant = Math.round((base * pourcentage) / 100);
    if (promo.plafond != null) montant = Math.min(montant, Math.round(promo.plafond));
    montant = Math.min(montant, base);
  } else {
    montant = Math.round(fraisLivraison);
  }
  return { montant: Math.max(0, montant), motif: null };
}

export function libelleReduction(promo: PromotionVerifiee): string {
  if (promo.typeReduction === 'livraison_offerte') return 'Livraison offerte';
  return `−${promo.valeurPourcentage} %${promo.plafond ? ` (max ${Math.round(promo.plafond)} FCFA)` : ''}`;
}
