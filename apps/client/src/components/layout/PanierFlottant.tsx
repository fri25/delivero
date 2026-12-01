import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPrixFcfa } from '@/lib/format';
import { useCartStore } from '@/stores/cart-store';

/**
 * Mobile only: floating blue cart bar above the tab bar, on the pages that
 * show the tab bar (the restaurant page has its own BarrePanier). Desktop
 * relies on the header cart pill, which shows the subtotal.
 */
export function PanierFlottant() {
  const items = useCartStore((state) => state.items);
  const restaurantNom = useCartStore((state) => state.restaurantNom);
  const nombre = items.reduce((total, item) => total + item.quantite, 0);
  const sousTotal = items.reduce((total, item) => total + item.prixUnitaire * item.quantite, 0);

  if (nombre === 0) return null;

  return (
    <Link
      to="/panier"
      className="fade-in-0 slide-in-from-bottom-4 animate-in fixed inset-x-3 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-3 rounded-2xl bg-primary px-3.5 py-2.5 text-primary-foreground shadow-[0_10px_30px_rgb(10_42_102/0.45)] duration-(--duration-fast) md:hidden"
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-sm font-extrabold text-primary tabular-nums">
        {nombre}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-tight font-bold">Voir mon panier</span>
        {restaurantNom && <span className="block truncate text-xs text-white/80">{restaurantNom}</span>}
      </span>
      <span className="text-[15px] font-bold tabular-nums">{formatPrixFcfa(sousTotal)}</span>
      <ChevronRight className="size-5 shrink-0" aria-hidden="true" />
    </Link>
  );
}
