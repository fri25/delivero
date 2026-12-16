import { EMPLETTES_ACTIF } from '@delivero/config/perimetre-v1';
import {
  Bell,
  CircleHelp,
  MapPin,
  PartyPopper,
  ShoppingBag,
  UtensilsCrossed,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export interface EtapeGuide {
  icone: LucideIcon;
  titre: string;
  texte: string;
  /** `data-guide` value of the element the arrow points at; none = centered card. */
  cible?: string;
  /** Screen the element lives on: the tour goes there first. */
  page?: string;
}

/** Guided tour shown after the first sign-in (GuideBienvenue). */
export function etapesGuide(prenom: string): EtapeGuide[] {
  return [
    {
      icone: PartyPopper,
      titre: prenom ? `Bienvenue, ${prenom} !` : 'Bienvenue !',
      texte: `ChapExpress vous livre partout à Natitingou : repas, colis, courses express${EMPLETTES_ACTIF ? ' et emplettes' : ''}. Suivez les flèches : on vous montre où toucher.`,
      page: '/',
    },
    {
      icone: MapPin,
      titre: 'Touchez ici pour choisir votre quartier',
      texte:
        "Votre quartier fixe le prix de la livraison. Au moment de commander, ajoutez toujours un point de repère (« derrière la pharmacie », « portail bleu ») : c'est lui qui guide le livreur jusqu'à vous.",
      cible: 'quartier',
      page: '/',
    },
    {
      icone: ShoppingBag,
      titre: 'Touchez un service pour commander',
      texte: `Repas, colis, courses express${EMPLETTES_ACTIF ? ', emplettes' : ''} : touchez la carte du service, puis remplissez le court formulaire.`,
      cible: 'services',
      page: '/',
    },
    {
      icone: UtensilsCrossed,
      titre: 'Les restaurants sont ici',
      texte:
        "Touchez « Repas » pour voir les restaurants et leurs plats. Votre restaurant n'y est pas ? En bas de la liste, un livreur peut aller vous le chercher.",
      cible: 'nav-repas',
      page: '/',
    },
    {
      icone: Wallet,
      titre: 'Votre panier, puis le paiement',
      texte:
        'Vos plats s’ajoutent ici. Touchez « Panier » pour valider et payer : Mobile Money au moment de commander, ou espèces à la livraison.',
      cible: 'nav-panier',
      page: '/',
    },
    {
      icone: Bell,
      titre: 'Suivez vos commandes ici',
      texte: 'Touchez « Commandes » pour voir où en est chaque commande, en direct, et appeler votre livreur.',
      cible: 'nav-commandes',
      page: '/',
    },
    {
      icone: CircleHelp,
      titre: 'Besoin d’aide ? Touchez ici',
      texte:
        "Dans « Compte » : vos adresses, l'aide, le support WhatsApp, et « Guide de démarrage » pour revoir cette visite.",
      cible: 'nav-compte',
      page: '/',
    },
  ];
}

// One flag per account: a phone is often shared (family, livreurs).
const CLE = 'chapexpress-client-guide-vu';

export function guideDejaVu(userId: string): boolean {
  try {
    return localStorage.getItem(`${CLE}:${userId}`) !== null;
  } catch {
    // Storage blocked: better never shown than shown on every visit.
    return true;
  }
}

export function marquerGuideVu(userId: string) {
  try {
    localStorage.setItem(`${CLE}:${userId}`, '1');
  } catch {
    // Storage blocked: nothing to remember, guideDejaVu already says "seen".
  }
}
