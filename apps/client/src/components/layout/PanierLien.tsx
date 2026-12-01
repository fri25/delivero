import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatPrixFcfa } from '@/lib/format';

/**
 * Cart shortcut of the blue header: white pill, red count, subtotal from md
 * (on mobile the pill stays compact next to the back arrow).
 */
export function PanierLien({ itemCount, sousTotal }: { itemCount: number; sousTotal: number }) {
  return (
    <Link
      to="/panier"
      className="relative flex h-10 shrink-0 items-center gap-2 rounded-full bg-white px-3.5 text-sm font-bold text-primary transition-colors hover:bg-white/90"
      aria-label={itemCount > 0 ? `Panier, ${itemCount} article${itemCount > 1 ? 's' : ''}` : 'Panier'}
    >
      <ShoppingCart className="size-4.5" strokeWidth={2} aria-hidden="true" />
      {itemCount > 0 ? (
        <>
          <span className="h-5 min-w-5 rounded-full bg-brand-red px-1.5 text-center text-[11px] leading-5 text-white tabular-nums">
            {itemCount}
          </span>
          <span className="hidden tabular-nums lg:inline">{formatPrixFcfa(sousTotal)}</span>
        </>
      ) : (
        <span className="hidden lg:inline">Panier</span>
      )}
    </Link>
  );
}
