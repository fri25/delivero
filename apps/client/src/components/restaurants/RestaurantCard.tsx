import { Clock, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MediaFrame } from '@/components/restaurants/MediaFrame';
import { getRestaurantImage } from '@/data/images';
import type { RestaurantSummary } from '@/api/types';
import { formatPrixFcfa } from '@/lib/format';
import { delaiPreparation } from '@/lib/filtres-catalogue';
import { miniature } from '@/lib/medias';
import { cn } from '@/lib/utils';

/**
 * Restaurant card: cover photo with the open/closed badge, round logo
 * overlapping the photo, then name, rating, preparation time and price.
 */
export function RestaurantCard({
  restaurant,
  priority = false,
  className,
}: {
  restaurant: RestaurantSummary;
  priority?: boolean;
  className?: string;
}) {
  const image = restaurant.imageUrl ? miniature(restaurant.imageUrl, 640) : getRestaurantImage(restaurant.nom);
  const ouvert = restaurant.statutOuverture;
  const delai = delaiPreparation(restaurant);
  const cuisine = restaurant.typesCuisine?.length
    ? restaurant.typesCuisine.slice(0, 2).join(', ')
    : restaurant.specialiteCuisine;

  return (
    <Link
      to={`/restaurants/${restaurant.id}`}
      className={cn(
        'carte group block overflow-hidden rounded-3xl transition-[box-shadow,translate] duration-(--duration-fast) hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        className,
      )}
    >
      <article>
        <div className="relative">
          <MediaFrame
            nom={restaurant.nom}
            image={image}
            ratio="wide"
            priority={priority}
            className={cn(!ouvert && 'grayscale')}
          >
            {!ouvert && (
              <span className="absolute inset-0 z-10 grid place-items-center bg-[#0b1a33]/45 text-[15px] font-bold text-white">
                Fermé pour l’instant
              </span>
            )}
            <span
              className={cn(
                'absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold',
                ouvert ? 'bg-white text-primary' : 'bg-white/90 text-muted-foreground',
              )}
            >
              {ouvert && <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />}
              {ouvert ? 'Ouvert' : 'Fermé'}
            </span>
          </MediaFrame>
          {restaurant.logoUrl && (
            <img
              src={miniature(restaurant.logoUrl, 112)}
              alt=""
              loading="lazy"
              className="absolute -bottom-6 left-4 z-10 size-13 rounded-full bg-white object-contain ring-3 ring-white shadow-md"
            />
          )}
        </div>

        <div className={cn('px-4 pb-4', restaurant.logoUrl ? 'pt-8' : 'pt-3.5')}>
          <h3 className={cn('line-clamp-1 text-[17px] font-extrabold', ouvert ? 'text-primary' : 'text-muted-foreground')}>
            {restaurant.nom}
          </h3>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-muted-foreground">
            {restaurant.noteMoyenne && (
              <span className="inline-flex items-center gap-1 font-bold text-foreground tabular-nums">
                <Star className="size-3.5 fill-[#f5a524] text-[#f5a524]" aria-hidden="true" />
                {restaurant.noteMoyenne}
              </span>
            )}
            {ouvert && delai !== null && (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" aria-hidden="true" />≈ {delai} min
              </span>
            )}
            {restaurant.prixMin != null && (
              <span>plat dès {formatPrixFcfa(restaurant.prixMin)}</span>
            )}
          </p>
          {restaurant.platsCorrespondants && restaurant.platsCorrespondants.length > 0 ? (
            <p className="mt-1 line-clamp-1 text-[13px] text-foreground">
              <span className="text-muted-foreground">Au menu : </span>
              {restaurant.platsCorrespondants.join(', ')}
            </p>
          ) : (cuisine || restaurant.description) && (
            <p className="mt-1 line-clamp-1 text-[13px] text-muted-foreground">{cuisine || restaurant.description}</p>
          )}
        </div>
      </article>
    </Link>
  );
}
