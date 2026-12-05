// Browser tab / shared-link title, one per page (pre-launch audit: every page
// was "ChapExpress — Client"). Set from the route's `handle` by TitrePage;
// a page whose title depends on its data (a restaurant) sets it itself.

export const TITRE_DEFAUT = 'ChapExpress — Livraison à Natitingou';

export interface HandleRoute {
  /** Page title, without the brand suffix. */
  titre?: string;
  /** The page sets document.title itself once its data is loaded. */
  titreDynamique?: boolean;
  /** Keep the page out of search engines (unknown URL, private pages). */
  noindex?: boolean;
}

export function titreComplet(titre?: string | null): string {
  return titre ? `${titre} | ChapExpress` : TITRE_DEFAUT;
}
