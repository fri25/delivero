import { History, Home, ShoppingCart, UserRound, UtensilsCrossed, type LucideIcon } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { estPageAvecBarre } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/stores/cart-store';

// `guide`: anchor of the guided tour (GuideBienvenue, lib/guide.ts).
const ONGLETS: { to: string; label: string; icon: LucideIcon; end?: boolean; guide?: string }[] = [
  { to: '/', label: 'Accueil', icon: Home, end: true },
  { to: '/repas', label: 'Repas', icon: UtensilsCrossed, guide: 'nav-repas' },
  { to: '/panier', label: 'Panier', icon: ShoppingCart, guide: 'nav-panier' },
  { to: '/commandes', label: 'Commandes', icon: History, guide: 'nav-commandes' },
  { to: '/compte', label: 'Compte', icon: UserRound, guide: 'nav-compte' },
];

/**
 * Mobile bottom tab bar: white sheet with rounded top corners, active tab
 * marked by a short blue rule on top, cart count in red.
 */
export function BottomNav() {
  const { pathname } = useLocation();
  const itemCount = useCartStore((state) => state.items.reduce((total, item) => total + item.quantite, 0));

  if (!estPageAvecBarre(pathname)) return null;

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-30 rounded-t-[20px] border-t border-border bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_rgb(11_26_51/0.08)] md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {ONGLETS.map(({ to, label, icon: Icon, end, guide }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              data-guide={guide}
              className={({ isActive }) =>
                cn(
                  'relative flex min-h-15 flex-col items-center justify-center gap-0.5 text-[11px]',
                  isActive ? 'font-bold text-primary' : 'font-semibold text-muted-foreground',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-0 h-[3px] w-7 rounded-b-full bg-primary" aria-hidden="true" />
                  )}
                  <span className="relative">
                    <Icon className="size-5.5" strokeWidth={isActive ? 2.25 : 1.75} aria-hidden="true" />
                    {to === '/panier' && itemCount > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 h-4 min-w-4 rounded-lg bg-brand-red px-1 text-center text-[11px] leading-4 font-bold text-white tabular-nums">
                        {itemCount}
                      </span>
                    )}
                  </span>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
