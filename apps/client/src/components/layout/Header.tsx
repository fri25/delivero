import { EMPLETTES_ACTIF } from '@delivero/config/perimetre-v1';
import { ArrowLeft, UserRound } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { PanierLien } from '@/components/layout/PanierLien';
import { QuartierSelectorDialog } from '@/components/layout/QuartierSelectorDialog';
import { estPageAvecBarre, estPageRacine } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';

// Active link: translucent white pill on the blue bar.
const lienDesktop = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex h-10 items-center rounded-lg px-3 text-[15px] font-bold transition-colors',
    isActive ? 'bg-white/15 text-white' : 'text-white/75 hover:bg-white/10 hover:text-white',
  );

// Desktop has room for direct links to each service: one click from any page.
const SERVICES = [
  { to: '/repas', label: 'Repas' },
  { to: '/colis', label: 'Colis' },
  { to: '/courses-express', label: 'Courses express' },
  ...(EMPLETTES_ACTIF ? [{ to: '/emplettes', label: 'Emplettes' }] : []),
];

/** Sticky brand bar, blue on every page (same height as before: sticky offsets rely on it). */
export function Header() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = useAuthStore((state) => state.user);
  const items = useCartStore((state) => state.items);
  const itemCount = items.reduce((total, item) => total + item.quantite, 0);
  const sousTotal = items.reduce((total, item) => total + item.prixUnitaire * item.quantite, 0);

  const avecRetour = !estPageRacine(pathname);
  // On mobile the tab bar already carries the cart; elsewhere (restaurant,
  // forms) keep a shortcut as soon as the cart holds something.
  const panierMobile = !estPageAvecBarre(pathname) && itemCount > 0 && pathname !== '/panier';

  const retour = () => {
    // React Router stores the history index: idx 0 means the user landed
    // here directly (shared link), so "back" would leave the app.
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate('/');
  };

  return (
    <header className="sticky top-0 z-20 bg-primary text-white shadow-[0_2px_14px_rgb(10_42_102/0.25)]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 md:h-17 md:gap-6 md:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-1 md:gap-5">
          {/* Mobile only: on desktop the browser's back button does the job. */}
          {avecRetour && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Retour"
              className="-ml-2 size-11 text-white hover:bg-white/10 hover:text-white md:hidden"
              onClick={retour}
            >
              <ArrowLeft className="size-5" />
            </Button>
          )}

          <Link
            to="/"
            className="shrink-0 font-heading text-xl leading-none font-extrabold tracking-[-0.03em] italic md:text-[22px]"
          >
            Chap<span className="text-[#ffd9db]">Express</span>
          </Link>

          {/* The home hero carries its own zone picker. */}
          {pathname !== '/' && <QuartierSelectorDialog variante="hero" className="hidden md:flex" />}
        </div>

        <nav aria-label="Navigation principale" className="hidden flex-1 items-center gap-1 md:flex">
          {SERVICES.map((service) => (
            <NavLink
              key={service.to}
              to={service.to}
              className={lienDesktop}
              data-guide={service.to === '/repas' ? 'nav-repas' : undefined}
            >
              {service.label}
            </NavLink>
          ))}
          <span className="flex-1" aria-hidden="true" />
          <NavLink to="/commandes" className={lienDesktop} data-guide="nav-commandes">
            Mes commandes
          </NavLink>
          {user ? (
            <NavLink to="/compte" className={lienDesktop} data-guide="nav-compte">
              <UserRound className="mr-1.5 size-4.5" aria-hidden="true" />
              <span className="max-w-[8rem] truncate">{user.nom.split(' ')[0]}</span>
            </NavLink>
          ) : (
            <NavLink to="/connexion" className={lienDesktop}>
              Se connecter
            </NavLink>
          )}
          <span className="ml-2" data-guide="nav-panier">
            <PanierLien itemCount={itemCount} sousTotal={sousTotal} />
          </span>
        </nav>

        {panierMobile && (
          <div className="md:hidden">
            <PanierLien itemCount={itemCount} sousTotal={sousTotal} />
          </div>
        )}
      </div>
    </header>
  );
}
