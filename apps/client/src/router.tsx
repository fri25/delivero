import type { ComponentType } from 'react';
import { EMPLETTES_ACTIF } from '@delivero/config/perimetre-v1';
import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { RootLayout } from '@/layouts/RootLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { ServicesHubPage } from '@/pages/ServicesHubPage';
import { RouteErrorPage } from '@/pages/RouteErrorPage';
import type { HandleRoute } from '@/lib/titre-page';

// Only the home page ships in the entry bundle (JS budget on 3G, see
// docs/exigences-non-fonctionnelles.md): every other page is its own chunk,
// downloaded when first visited.
function page<K extends string>(load: () => Promise<Record<K, ComponentType>>, name: K) {
  return async () => ({ Component: (await load())[name] });
}

// Emplettes hors périmètre V1 : routes non déclarées tant qu'EMPLETTES_ACTIF
// est faux, donc inatteignables. Leurs chunks sont tout de même émis par le
// bundler (import() dynamique) mais exclus du précache du service worker
// (globIgnores dans vite.config.ts) : jamais téléchargés. Des imports
// statiques les élimineraient, mais leurs dépendances (Radix Select,
// floating-ui) resteraient alors dans le bundle d'entrée.
const emplettesPubliques: RouteObject[] = EMPLETTES_ACTIF
  ? [{ path: 'emplettes', handle: { titre: 'Emplettes' } satisfies HandleRoute, lazy: page(() => import('@/pages/EmplettesFormPage'), 'EmplettesFormPage') }]
  : [];
const emplettesProtegees: RouteObject[] = EMPLETTES_ACTIF
  ? [
      {
        path: 'emplettes/commandes', handle: { titre: 'Mes emplettes', noindex: true } satisfies HandleRoute,
        lazy: page(() => import('@/pages/EmplettesOrdersPage'), 'EmplettesOrdersPage'),
      },
      {
        path: 'emplettes/commandes/:id', handle: { titre: 'Suivi des emplettes', noindex: true } satisfies HandleRoute,
        lazy: page(() => import('@/pages/EmplettesOrderDetailPage'), 'EmplettesOrderDetailPage'),
      },
    ]
  : [];

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <ServicesHubPage /> },
      { path: 'repas', handle: { titre: 'Repas livrés à Natitingou' } satisfies HandleRoute, lazy: page(() => import('@/pages/RepasHomePage'), 'RepasHomePage') },
      { path: 'restaurants/:id', handle: { titreDynamique: true } satisfies HandleRoute, lazy: page(() => import('@/pages/RestaurantPage'), 'RestaurantPage') },
      { path: 'panier', handle: { titre: 'Panier', noindex: true } satisfies HandleRoute, lazy: page(() => import('@/pages/CartPage'), 'CartPage') },
      { path: 'colis', handle: { titre: 'Envoyer un colis à Natitingou' } satisfies HandleRoute, lazy: page(() => import('@/pages/ColisFormPage'), 'ColisFormPage') },
      // Public, sans authentification (suivi destinataire).
      { path: 'colis/suivi/:id', handle: { titre: 'Suivi du colis', noindex: true } satisfies HandleRoute, lazy: page(() => import('@/pages/ColisSuiviPage'), 'ColisSuiviPage') },
      {
        path: 'courses-express', handle: { titre: 'Courses express à Natitingou' } satisfies HandleRoute,
        lazy: page(() => import('@/pages/CoursesExpressFormPage'), 'CoursesExpressFormPage'),
      },
      ...emplettesPubliques,
      // F-CLI-02 : suivi d'une commande sans compte, par lien signé (public).
      { path: 'suivi/:jeton', handle: { titre: 'Suivi de commande', noindex: true } satisfies HandleRoute, lazy: page(() => import('@/pages/SuiviInvitePage'), 'SuiviInvitePage') },
      {
        path: 'suivi/:jeton/paiement', handle: { titre: 'Paiement', noindex: true } satisfies HandleRoute,
        lazy: page(() => import('@/pages/PaiementRetourInvitePage'), 'PaiementRetourInvitePage'),
      },
      { path: 'connexion', handle: { titre: 'Connexion', noindex: true } satisfies HandleRoute, lazy: page(() => import('@/pages/LoginPage'), 'LoginPage') },
      { path: 'inscription', handle: { titre: 'Créer un compte', noindex: true } satisfies HandleRoute, lazy: page(() => import('@/pages/RegisterPage'), 'RegisterPage') },
      { path: 'aide', handle: { titre: 'Aide et questions fréquentes' } satisfies HandleRoute, lazy: page(() => import('@/pages/HelpPage'), 'HelpPage') },
      // Public: signed out, it invites to sign in.
      { path: 'compte', handle: { titre: 'Mon compte', noindex: true } satisfies HandleRoute, lazy: page(() => import('@/pages/ComptePage'), 'ComptePage') },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'commandes', handle: { titre: 'Mes commandes', noindex: true } satisfies HandleRoute, lazy: page(() => import('@/pages/OrdersPage'), 'OrdersPage') },
          { path: 'commandes/:id', handle: { titre: 'Suivi de commande', noindex: true } satisfies HandleRoute, lazy: page(() => import('@/pages/OrderDetailPage'), 'OrderDetailPage') },
          { path: 'adresses', handle: { titre: 'Mes adresses', noindex: true } satisfies HandleRoute, lazy: page(() => import('@/pages/AdressesPage'), 'AdressesPage') },
          {
            path: 'colis/commandes', handle: { titre: 'Mes colis', noindex: true } satisfies HandleRoute,
            lazy: page(() => import('@/pages/ColisOrdersPage'), 'ColisOrdersPage'),
          },
          {
            path: 'colis/commandes/:id', handle: { titre: 'Suivi du colis', noindex: true } satisfies HandleRoute,
            lazy: page(() => import('@/pages/ColisOrderDetailPage'), 'ColisOrderDetailPage'),
          },
          {
            path: 'courses-express/commandes', handle: { titre: 'Mes courses express', noindex: true } satisfies HandleRoute,
            lazy: page(() => import('@/pages/CoursesExpressOrdersPage'), 'CoursesExpressOrdersPage'),
          },
          {
            path: 'courses-express/commandes/:id', handle: { titre: 'Suivi de la course', noindex: true } satisfies HandleRoute,
            lazy: page(() => import('@/pages/CoursesExpressOrderDetailPage'), 'CoursesExpressOrderDetailPage'),
          },
          ...emplettesProtegees,
          // FedaPay return URL (callback_url set by the API).
          {
            path: 'paiement/retour/:commandeId', handle: { titre: 'Paiement', noindex: true } satisfies HandleRoute,
            lazy: page(() => import('@/pages/PaiementRetourPage'), 'PaiementRetourPage'),
          },
        ],
      },
      { path: '*', handle: { titre: 'Page introuvable', noindex: true } satisfies HandleRoute, lazy: page(() => import('@/pages/NotFoundPage'), 'NotFoundPage') },
    ],
  },
]);
