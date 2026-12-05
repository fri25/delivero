import type { TypeCuisine } from '@delivero/config/types-cuisine';
import type { RestaurantSummary } from '@/api/types';

export type TranchePrix = 'economique' | 'moyen' | 'eleve';

// [DÉDUIT] Price bands (FCFA). A restaurant matches a band when its price
// range (`prixMin`–`prixMax`, computed by the API) overlaps it: it has
// dishes around that price. No band is defined in the specs: adjust here.
export const TRANCHES_PRIX: Record<TranchePrix, { label: string; min: number; max: number }> = {
  economique: { label: 'Moins de 1 500 F', min: 0, max: 1500 },
  moyen: { label: '1 500 – 3 000 F', min: 1501, max: 3000 },
  eleve: { label: 'Plus de 3 000 F', min: 3001, max: Number.POSITIVE_INFINITY },
};

export const NOTE_MIN = 4;
export const DELAI_MAX_MIN = 20;

/**
 * Preparation time shown to clients (minutes), null when the restaurant has
 * not set one: no made-up default, the card and the page then show none.
 */
export function delaiPreparation(restaurant: {
  delaiPreparationMin: number | null;
  delaiMoyenMinutes?: number | null;
}): number | null {
  return restaurant.delaiPreparationMin ?? restaurant.delaiMoyenMinutes ?? null;
}

/** The rating filter only makes sense once some restaurant has reviews. */
export function filtreNoteUtile(restaurants: RestaurantSummary[]): boolean {
  return restaurants.some((restaurant) => restaurant.noteMoyenne !== null);
}

export interface FiltresCatalogue {
  ouvertsSeulement: boolean;
  cuisine: TypeCuisine | null;
  prix: TranchePrix | null;
  bienNotes: boolean;
  rapides: boolean;
}

export const FILTRES_VIDES: FiltresCatalogue = {
  ouvertsSeulement: false,
  cuisine: null,
  prix: null,
  bienNotes: false,
  rapides: false,
};

export function filtresActifs(filtres: FiltresCatalogue): boolean {
  return (
    filtres.ouvertsSeulement || filtres.cuisine !== null || filtres.prix !== null || filtres.bienNotes || filtres.rapides
  );
}

/**
 * A restaurant missing the filtered data (no rating yet, no preparation time,
 * no priced dish) is excluded by that filter: showing it would contradict
 * what the client asked for.
 */
export function filtrerRestaurants(restaurants: RestaurantSummary[], filtres: FiltresCatalogue): RestaurantSummary[] {
  return restaurants.filter((restaurant) => {
    if (filtres.ouvertsSeulement && !restaurant.statutOuverture) return false;
    if (filtres.cuisine && !restaurant.typesCuisine.includes(filtres.cuisine)) return false;
    if (filtres.prix) {
      const tranche = TRANCHES_PRIX[filtres.prix];
      if (
        restaurant.prixMin === null ||
        restaurant.prixMax === null ||
        restaurant.prixMax < tranche.min ||
        restaurant.prixMin > tranche.max
      ) {
        return false;
      }
    }
    if (filtres.bienNotes && (restaurant.noteMoyenne === null || Number(restaurant.noteMoyenne) < NOTE_MIN)) {
      return false;
    }
    if (filtres.rapides) {
      const delai = delaiPreparation(restaurant);
      if (delai === null || delai > DELAI_MAX_MIN) return false;
    }
    return true;
  });
}
