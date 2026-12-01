import { describe, expect, it } from 'vitest';
import { apercuReduction, type PromotionVerifiee } from './promotion';

const promo = (patch: Partial<PromotionVerifiee> = {}): PromotionVerifiee => ({
  code: 'TEST',
  description: null,
  typeReduction: 'pourcentage',
  valeurPourcentage: 10,
  plafond: null,
  montantMinimum: null,
  ...patch,
});

describe('apercuReduction', () => {
  it('takes the percentage of the base, capped', () => {
    expect(apercuReduction(promo(), 5000, 500)).toEqual({ montant: 500, motif: null });
    expect(apercuReduction(promo({ valeurPourcentage: 50, plafond: 1000 }), 5000, 500).montant).toBe(1000);
  });

  it('waives the delivery fee', () => {
    expect(apercuReduction(promo({ typeReduction: 'livraison_offerte' }), 5000, 700).montant).toBe(700);
  });

  it('gives nothing below the minimum, with the reason', () => {
    expect(apercuReduction(promo({ montantMinimum: 6000 }), 5000, 500)).toEqual({
      montant: 0,
      motif: 'Valable dès 6000 FCFA de commande.',
    });
  });
});
