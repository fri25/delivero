import {
  correspondanceRecherche,
  type RestaurantRecherche,
} from './recherche-catalogue';

const GELATO: RestaurantRecherche = {
  nom: 'LE GELATO',
  specialiteCuisine: null,
  typesCuisine: ['Glaces & desserts', 'Pizza'],
  plats: [
    { nom: 'Crêpe au chocolat', description: null, categorie: 'CREPES' },
    { nom: 'Riz gras', description: 'Servi avec amiwo', categorie: 'PLATS' },
    { nom: 'Pâtes bolognaise', description: null, categorie: 'PATES' },
    { nom: 'Riz cantonais', description: null, categorie: 'PLATS' },
  ],
};

describe('correspondanceRecherche', () => {
  it('finds a dish by name, ignoring case and accents', () => {
    expect(correspondanceRecherche(GELATO, 'riz')).toEqual([
      'Riz gras',
      'Riz cantonais',
    ]);
    expect(correspondanceRecherche(GELATO, 'pates')).toEqual([
      'Pâtes bolognaise',
    ]);
    expect(correspondanceRecherche(GELATO, 'CREPE')).toEqual([
      'Crêpe au chocolat',
    ]);
  });

  it('finds a dish by its description', () => {
    expect(correspondanceRecherche(GELATO, 'amiwo')).toEqual(['Riz gras']);
  });

  it('matches the restaurant itself without listing dishes', () => {
    expect(correspondanceRecherche(GELATO, 'gelato')).toEqual([]);
    expect(correspondanceRecherche(GELATO, 'pizza')).toEqual([]);
  });

  it('returns null when nothing matches', () => {
    expect(correspondanceRecherche(GELATO, 'poisson')).toBeNull();
  });

  it('lists at most three dishes', () => {
    const plats = ['a', 'b', 'c', 'd'].map((x) => ({
      nom: `Poulet ${x}`,
      description: null,
      categorie: null,
    }));
    expect(
      correspondanceRecherche({ ...GELATO, plats }, 'poulet'),
    ).toHaveLength(3);
  });
});
