import { TYPES_CUISINE, type TypeCuisine } from '@delivero/config/types-cuisine';
import { Link } from 'react-router-dom';
import { getCuisineImage } from '@/data/images';

const LABELS: Record<TypeCuisine, string> = {
  'Cuisine locale': 'Cuisine locale',
  Grillades: 'Grillades',
  'Fast-food': 'Fast-food',
  Pizza: 'Pizzas',
  'Sandwichs & chawarma': 'Chawarma',
  'Petit-déjeuner': 'Petit-déj',
  'Café & boissons': 'Boissons',
  Pâtisserie: 'Pâtisserie',
};

/**
 * Home "what do you feel like eating" row: round photos, one per cuisine
 * type, each opening the Repas catalogue already filtered (/repas?cuisine=…).
 */
export function CuisineCercles() {
  return (
    <section aria-labelledby="titre-cuisines" className="space-y-3">
      <h2 id="titre-cuisines" className="font-heading text-xl font-extrabold tracking-tight md:text-2xl">
        Que voulez-vous manger aujourd’hui ?
      </h2>
      <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pt-1 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-8 md:gap-4 md:overflow-visible md:px-0">
        {TYPES_CUISINE.map((cuisine) => {
          const image = getCuisineImage(cuisine);
          return (
            <li key={cuisine} className="w-20 shrink-0 md:w-auto">
              <Link
                to={`/repas?cuisine=${encodeURIComponent(cuisine)}`}
                className="group flex flex-col items-center gap-2 text-center text-[13px] leading-tight font-bold focus-visible:outline-none"
              >
                <span className="relative block size-18 overflow-hidden rounded-full bg-accent ring-3 ring-card shadow-(--shadow-carte) transition-[box-shadow] group-hover:ring-primary/40 group-focus-visible:ring-primary md:size-22">
                  {image && (
                    <img
                      src={image.src}
                      srcSet={image.srcSet}
                      sizes="96px"
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-(--duration-base) group-hover:scale-105"
                    />
                  )}
                </span>
                {LABELS[cuisine]}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
