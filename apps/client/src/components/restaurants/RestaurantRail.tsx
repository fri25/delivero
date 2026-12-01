import { Link } from 'react-router-dom';
import type { RestaurantSummary } from '@/api/types';
import { RestaurantCard } from '@/components/restaurants/RestaurantCard';

/**
 * Open restaurants, shared by the home hub and the Repas page: the same card
 * as the full list, horizontal scroll on mobile, grid from md.
 */
export function RestaurantRail({
  titre,
  restaurants,
  lienTout,
}: {
  titre: string;
  restaurants: RestaurantSummary[];
  /** Destination of the "Tout voir" link; omitted when already on the list. */
  lienTout?: string;
}) {
  if (restaurants.length === 0) return null;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-xl font-extrabold tracking-tight md:text-2xl">{titre}</h2>
        {lienTout && (
          <Link to={lienTout} className="flex min-h-11 items-center text-sm font-bold text-primary hover:underline">
            Tout voir ›
          </Link>
        )}
      </div>

      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pt-1 pb-3 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-4">
        {restaurants.map((r) => (
          <RestaurantCard key={r.id} restaurant={r} className="w-68 shrink-0 snap-start md:w-auto" />
        ))}
      </div>
    </section>
  );
}
