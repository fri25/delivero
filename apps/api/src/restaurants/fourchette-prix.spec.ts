import { fourchettePrixRepas } from './restaurants.service';

const plat = (prix: number, categorie: string | null = null) => ({
  prix: { toString: () => String(prix) },
  categorie,
});

describe('fourchettePrixRepas', () => {
  it('gives the cheapest and dearest dish', () => {
    expect(
      fourchettePrixRepas([
        plat(3800, 'PIZZA'),
        plat(1000, 'CREPES'),
        plat(4500),
      ]),
    ).toEqual({ prixMin: 1000, prixMax: 4500 });
  });

  it('leaves drinks and add-ons out', () => {
    expect(
      fourchettePrixRepas([
        plat(300, 'Boissons'),
        plat(200, 'Suppléments'),
        plat(250, 'SUPPLEMENTS'),
        plat(500, 'Accompagnements'),
        plat(2500, 'Plats'),
      ]),
    ).toEqual({ prixMin: 2500, prixMax: 2500 });
  });

  it('is empty without a priced dish', () => {
    expect(fourchettePrixRepas([plat(300, 'Boissons')])).toEqual({
      prixMin: null,
      prixMax: null,
    });
  });
});
