import {
  calculerReduction,
  motifRefus,
  type ContexteCommande,
  type ReglePromotion,
} from './reduction';

const regle = (patch: Partial<ReglePromotion> = {}): ReglePromotion => ({
  typeReduction: 'pourcentage',
  valeurPourcentage: 10,
  plafond: null,
  typeService: null,
  partenaireId: null,
  montantMinimum: null,
  debutAt: null,
  finAt: null,
  actif: true,
  ...patch,
});

const repas: ContexteCommande = {
  typeService: 'repas',
  partenaireId: 'resto-1',
  base: 5000,
  fraisLivraison: 500,
};
const colis: ContexteCommande = {
  typeService: 'colis',
  partenaireId: null,
  base: 1000,
  fraisLivraison: 1000,
};
const maintenant = new Date('2026-12-01T12:00:00Z');

describe('motifRefus', () => {
  it('accepts a valid global code', () => {
    expect(motifRefus(regle(), repas, maintenant)).toBeNull();
  });

  it('refuses an inactive, future or expired code', () => {
    expect(motifRefus(regle({ actif: false }), repas, maintenant)).toMatch(
      /plus actif/,
    );
    expect(
      motifRefus(regle({ debutAt: new Date('2026-12-02') }), repas, maintenant),
    ).toMatch(/pas encore/);
    expect(
      motifRefus(regle({ finAt: new Date('2026-11-30') }), repas, maintenant),
    ).toMatch(/expiré/);
  });

  it('refuses another service or another restaurant', () => {
    expect(
      motifRefus(regle({ typeService: 'colis' }), repas, maintenant),
    ).toMatch(/service/);
    expect(
      motifRefus(regle({ partenaireId: 'resto-2' }), repas, maintenant),
    ).toMatch(/autre restaurant/);
  });

  it('refuses below the minimum amount, on the base', () => {
    expect(
      motifRefus(regle({ montantMinimum: 6000 }), repas, maintenant),
    ).toMatch(/6000/);
    expect(
      motifRefus(regle({ montantMinimum: 5000 }), repas, maintenant),
    ).toBeNull();
  });
});

describe('calculerReduction', () => {
  it('takes the percentage of the base, rounded', () => {
    expect(calculerReduction(regle({ valeurPourcentage: 15 }), repas)).toEqual({
      montant: 750,
      partPartenaire: 0,
    });
  });

  it('applies the cap', () => {
    expect(
      calculerReduction(regle({ valeurPourcentage: 50, plafond: 1000 }), repas)
        .montant,
    ).toBe(1000);
  });

  it('never exceeds the base', () => {
    expect(
      calculerReduction(regle({ valeurPourcentage: 100 }), colis).montant,
    ).toBe(1000);
  });

  it('waives the delivery fee', () => {
    expect(
      calculerReduction(regle({ typeReduction: 'livraison_offerte' }), repas)
        .montant,
    ).toBe(500);
    expect(
      calculerReduction(regle({ typeReduction: 'livraison_offerte' }), colis)
        .montant,
    ).toBe(1000);
  });

  it('charges the restaurant when the code is tied to it', () => {
    expect(
      calculerReduction(regle({ partenaireId: 'resto-1' }), repas),
    ).toEqual({
      montant: 500,
      partPartenaire: 500,
    });
  });
});
