import { EMPLETTES_ACTIF, ESPECES_ACTIF } from '@delivero/config/perimetre-v1';
import { MessageCircle, Search, ShoppingBasket } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActiveOrderBanner } from '@/components/home/ActiveOrderBanner';
import { ActiverNotificationsCard } from '@/components/home/ActiverNotificationsCard';
import { CommandesInviteCard } from '@/components/home/CommandesInviteCard';
import { CuisineCercles } from '@/components/home/CuisineCercles';
import { PourquoiChapExpress } from '@/components/home/PourquoiChapExpress';
import { ServiceTuile } from '@/components/home/ServiceTuile';
import { RestaurantRail } from '@/components/restaurants/RestaurantRail';
import { InstallAppPrompt } from '@/components/layout/InstallAppPrompt';
import { QuartierSelectorDialog } from '@/components/layout/QuartierSelectorDialog';
import { getPlatImage, getServiceImage } from '@/data/images';
import { WHATSAPP_SUPPORT } from '@/lib/support';
import { cn } from '@/lib/utils';
import { useRestaurants } from '@/api/restaurants';

const PHOTO_REPAS = getServiceImage('repas');
const PHOTO_COLIS = getServiceImage('colis');
const PHOTO_COURSES_EXPRESS = getServiceImage('courses-express');

const SERVICES = [
  // The hero already shows the grilled fish: the Repas tile takes another dish.
  { to: '/repas', label: 'Repas', description: 'Les restaurants de la ville', image: getPlatImage('Riz gras') },
  { to: '/colis', label: 'Colis', description: 'Remis en main propre', image: PHOTO_COLIS.square },
  {
    to: '/courses-express',
    label: 'Courses express',
    description: 'Pharmacie, document, dépôt',
    image: PHOTO_COURSES_EXPRESS.square,
  },
  ...(EMPLETTES_ACTIF
    ? [
        {
          to: '/emplettes',
          label: 'Emplettes',
          description: 'On fait le marché pour vous',
          illustration: <ShoppingBasket className="size-10" strokeWidth={1.5} aria-hidden="true" />,
        },
      ]
    : []),
];

const REPERES = ['~30 min en ville', ESPECES_ACTIF ? 'Espèces ou Mobile Money' : 'Mobile Money', 'Prix fixe par quartier'];

export function ServicesHubPage() {
  const navigate = useNavigate();
  const [recherche, setRecherche] = useState('');
  const { data: restaurants } = useRestaurants();
  const ouverts = (restaurants ?? []).filter((r) => r.statutOuverture).slice(0, 8);

  const chercher = (event: FormEvent) => {
    event.preventDefault();
    const q = recherche.trim();
    navigate(q ? `/repas?q=${encodeURIComponent(q)}` : '/repas');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-7 lg:max-w-6xl lg:space-y-10">
      <section
        aria-labelledby="titre-accueil"
        className="relative -mx-4 -mt-5 overflow-hidden bg-primary text-primary-foreground md:mx-0 md:mt-0 md:rounded-3xl lg:grid lg:grid-cols-[1fr_440px]"
      >
        {/* Decorative discs, as on the brand banner. */}
        <span className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-white/8" aria-hidden="true" />
        <span className="pointer-events-none absolute -bottom-28 -left-16 size-60 rounded-full bg-brand-navy/35" aria-hidden="true" />

        <div className="relative px-4 pt-4 pb-6 md:p-8 lg:p-10">
          <div data-guide="quartier" className="w-fit">
            <QuartierSelectorDialog variante="hero" className="-ml-1" />
          </div>
          <h1 id="titre-accueil" className="mt-4 font-heading text-[30px] leading-[1.05] font-extrabold tracking-tight italic lg:text-[46px]">
            Livré chez vous,
            <br />
            <span className="text-[#ffd9db]">partout à Natitingou.</span>
          </h1>
          <span className="mt-3 block h-1.5 w-14 rounded-full bg-brand-red" aria-hidden="true" />

          <div className="mt-5 rounded-2xl bg-card p-3 text-foreground shadow-[0_20px_50px_rgb(0_0_20/0.3)] lg:max-w-lg">
            <form role="search" onSubmit={chercher} className="flex h-12 items-center gap-2 rounded-xl bg-background pr-1.5 pl-3.5">
              <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <label htmlFor="recherche-accueil" className="sr-only">
                Rechercher un restaurant ou un plat
              </label>
              <input
                id="recherche-accueil"
                value={recherche}
                onChange={(event) => setRecherche(event.target.value)}
                placeholder="Un plat, un restaurant…"
                className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              />
              <button type="submit" className="h-9 shrink-0 cursor-pointer rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground">
                Chercher
              </button>
            </form>
            <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 px-1 text-[13px] text-muted-foreground">
              {REPERES.map((repere) => (
                <li key={repere} className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                  {repere}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {PHOTO_REPAS.wide && (
          <img
            src={PHOTO_REPAS.wide.src}
            srcSet={PHOTO_REPAS.wide.srcSet}
            sizes="440px"
            alt=""
            fetchPriority="high"
            className="relative hidden h-full w-full object-cover lg:block"
          />
        )}
      </section>

      <ActiveOrderBanner />

      <section aria-label="Nos services" data-guide="services">
        <div className={cn('grid gap-3 lg:gap-4', SERVICES.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3')}>
          {SERVICES.map((service, index) => (
            <ServiceTuile key={service.to} {...service} priority={index === 0} />
          ))}
        </div>
      </section>

      <CuisineCercles />

      <RestaurantRail titre="Ouverts maintenant" restaurants={ouverts} lienTout="/repas" />

      <ActiverNotificationsCard />
      <CommandesInviteCard />

      <PourquoiChapExpress />

      <section className="relative overflow-hidden rounded-3xl bg-[#0b1a33] p-5 text-white sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-7">
        <span className="pointer-events-none absolute -right-12 -bottom-16 size-52 rounded-full bg-white/6" aria-hidden="true" />
        <div className="relative">
          <h2 className="font-heading text-lg font-extrabold">Commander par téléphone ou poser une question</h2>
          <p className="mt-1 text-sm text-[#c4d0e8]">L’équipe ChapExpress répond sur WhatsApp, 7 jours sur 7.</p>
        </div>
        <a
          href={WHATSAPP_SUPPORT}
          target="_blank"
          rel="noreferrer"
          className="relative mt-4 inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1f9d55] px-5 text-sm font-bold text-white hover:bg-[#1a8a4a] sm:mt-0"
        >
          <MessageCircle className="size-4.5" aria-hidden="true" />
          Écrire sur WhatsApp
        </a>
      </section>

      <InstallAppPrompt />
    </div>
  );
}
