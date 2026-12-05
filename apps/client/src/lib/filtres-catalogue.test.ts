import { describe, expect, it } from 'vitest';
import type { RestaurantSummary } from '@/api/types';
import {
  FILTRES_VIDES,
  delaiPreparation,
  filtreNoteUtile,
  filtrerRestaurants,
  filtresActifs,
} from './filtres-catalogue';

const resto = (r: Partial<RestaurantSummary> & { id: string }): RestaurantSummary => ({
  nom: r.id,
  logoUrl: null,
  imageUrl: null,
  description: null,
  horaires: null,
  noteMoyenne: null,
  statutOuverture: true,
  typesCuisine: [],
  delaiPreparationMin: null,
  prixMin: null,
  prixMax: null,
  ...r,
});

const CATALOGUE = [
  resto({ id: 'grill', typesCuisine: ['Grillades'], prixMin: 3500, prixMax: 6000, noteMoyenne: '4.50', delaiPreparationMin: 30 }),
  resto({ id: 'cafe', typesCuisine: ['Café & boissons'], prixMin: 500, prixMax: 900, noteMoyenne: '3.80', delaiPreparationMin: 12 }),
  resto({ id: 'ferme', typesCuisine: ['Grillades'], prixMin: 2000, prixMax: 2500, statutOuverture: false }),
  resto({ id: 'nouveau' }),
];

const ids = (liste: RestaurantSummary[]) => liste.map((r) => r.id);

describe('filtrerRestaurants', () => {
  it('returns everything without filters', () => {
    expect(ids(filtrerRestaurants(CATALOGUE, FILTRES_VIDES))).toEqual(['grill', 'cafe', 'ferme', 'nouveau']);
    expect(filtresActifs(FILTRES_VIDES)).toBe(false);
  });

  it('filters by cuisine type', () => {
    expect(ids(filtrerRestaurants(CATALOGUE, { ...FILTRES_VIDES, cuisine: 'Grillades' }))).toEqual(['grill', 'ferme']);
  });

  it('filters by price band on the menu price range', () => {
    expect(ids(filtrerRestaurants(CATALOGUE, { ...FILTRES_VIDES, prix: 'economique' }))).toEqual(['cafe']);
    expect(ids(filtrerRestaurants(CATALOGUE, { ...FILTRES_VIDES, prix: 'moyen' }))).toEqual(['ferme']);
    expect(ids(filtrerRestaurants(CATALOGUE, { ...FILTRES_VIDES, prix: 'eleve' }))).toEqual(['grill']);
  });

  it('lists a wide menu in every band it has dishes in', () => {
    // 1 000 F crêpes and 4 500 F pizzas: found by "Moins de 1 500 F" too.
    const gelato = [resto({ id: 'gelato', prixMin: 1000, prixMax: 4500 })];
    for (const prix of ['economique', 'moyen', 'eleve'] as const) {
      expect(ids(filtrerRestaurants(gelato, { ...FILTRES_VIDES, prix }))).toEqual(['gelato']);
    }
  });

  it('excludes restaurants without the data a filter needs', () => {
    expect(ids(filtrerRestaurants(CATALOGUE, { ...FILTRES_VIDES, bienNotes: true }))).toEqual(['grill']);
    expect(ids(filtrerRestaurants(CATALOGUE, { ...FILTRES_VIDES, rapides: true }))).toEqual(['cafe']);
  });

  it('combines filters', () => {
    const filtres = { ...FILTRES_VIDES, ouvertsSeulement: true, cuisine: 'Grillades' as const };
    expect(ids(filtrerRestaurants(CATALOGUE, filtres))).toEqual(['grill']);
    expect(filtresActifs(filtres)).toBe(true);
  });
});

describe('delaiPreparation', () => {
  it('uses the time the restaurant set, without a made-up default', () => {
    expect(delaiPreparation({ delaiPreparationMin: 15, delaiMoyenMinutes: 30 })).toBe(15);
    expect(delaiPreparation({ delaiPreparationMin: null, delaiMoyenMinutes: 30 })).toBe(30);
    expect(delaiPreparation({ delaiPreparationMin: null })).toBeNull();
  });
});

describe('filtreNoteUtile', () => {
  it('is only useful once a restaurant has a rating', () => {
    expect(filtreNoteUtile([resto({ id: 'a' }), resto({ id: 'b' })])).toBe(false);
    expect(filtreNoteUtile(CATALOGUE)).toBe(true);
  });
});
