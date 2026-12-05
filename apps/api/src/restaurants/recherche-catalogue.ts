// Client catalogue search (F-CLI-11): the search box promises "un plat, un
// restaurant", so a restaurant matches on its own name, speciality and cuisine
// types, or on one of its available dishes (name, description, category).
// Accents and case are ignored: "pates" finds "Pâtes", "amiwo" finds "Amiwo".
// The catalogue is a few dozen restaurants, already loaded with their dishes:
// filtering here is simpler than an SQL search and accent-insensitive.

export function normaliserRecherche(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export interface RestaurantRecherche {
  nom: string;
  specialiteCuisine: string | null;
  typesCuisine: string[];
  plats: {
    nom: string;
    description: string | null;
    categorie: string | null;
  }[];
}

const NB_PLATS_AFFICHES = 3;

/**
 * Null when the restaurant does not match; otherwise the names of the dishes
 * that match (empty when the restaurant itself does), shown on its card.
 */
export function correspondanceRecherche(
  restaurant: RestaurantRecherche,
  recherche: string,
): string[] | null {
  const terme = normaliserRecherche(recherche);
  if (!terme) {
    return [];
  }
  const contient = (texte: string | null) =>
    texte !== null && normaliserRecherche(texte).includes(terme);

  const plats = restaurant.plats
    .filter(
      (plat) =>
        contient(plat.nom) ||
        contient(plat.description) ||
        contient(plat.categorie),
    )
    .map((plat) => plat.nom);
  if (plats.length > 0) {
    return plats.slice(0, NB_PLATS_AFFICHES);
  }
  if (
    contient(restaurant.nom) ||
    contient(restaurant.specialiteCuisine) ||
    restaurant.typesCuisine.some(contient)
  ) {
    return [];
  }
  return null;
}
