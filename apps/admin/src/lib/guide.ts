import { BarChart3, HandCoins, PhoneCall, ShieldCheck, Store, type LucideIcon } from 'lucide-react';

export interface EtapeGuide {
  icone: LucideIcon;
  titre: string;
  texte: string;
}

/** Welcome guide shown after the first sign-in (GuideBienvenue). */
export function etapesGuide(prenom: string): EtapeGuide[] {
  return [
    {
      icone: ShieldCheck,
      titre: prenom ? `Bienvenue, ${prenom} !` : 'Bienvenue !',
      texte:
        "Voici le back-office ChapExpress : supervision des commandes, de l'argent et du réseau. Le menu est rangé en trois groupes, présentés ici.",
    },
    {
      icone: BarChart3,
      titre: 'Pilotage : commandes et dispatch',
      texte:
        "Le tableau de bord résume la journée. « Commandes » liste les 4 services : l'attribution aux livreurs est automatique (rotation), vous pouvez réattribuer ou annuler une commande à la main.",
    },
    {
      icone: PhoneCall,
      titre: 'Saisie manuelle',
      texte: 'Un client commande par téléphone ou WhatsApp ? Saisissez sa commande vous-même depuis « Saisie manuelle ».',
    },
    {
      icone: HandCoins,
      titre: 'Argent',
      texte:
        "« Remboursements » (pastille rouge quand il y en a à traiter), « Caisse » pour les clôtures journalières des livreurs, « Codes promo » pour les promotions.",
    },
    {
      icone: Store,
      titre: 'Réseau',
      texte:
        'Restaurants, livreurs, quartiers (qui fixent les prix de livraison) et zones. Le bouton « ? » en haut permet de revoir ce guide.',
    },
  ];
}

// One flag per account: a phone is often shared (family, livreurs).
const CLE = 'chapexpress-admin-guide-vu';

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
