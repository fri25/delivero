import { BarChart3, BellRing, ClipboardList, Power, Settings, Store, UtensilsCrossed, type LucideIcon } from 'lucide-react';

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
      icone: Store,
      titre: prenom ? `Bienvenue, ${prenom} !` : 'Bienvenue !',
      texte:
        "Voici l'espace partenaire ChapExpress de votre restaurant. Laissez-le ouvert près du comptoir pendant le service. Suivez les flèches : on vous montre où toucher.",
      page: '/',
    },
    {
      icone: Power,
      titre: 'Touchez ici pour ouvrir ou fermer',
      texte:
        "Ce bouton ouvre ou ferme votre restaurant aux commandes. Fermé, il n'apparaît plus aux clients : pensez à l'ouvrir en début de service.",
      cible: 'ouverture',
      page: '/',
    },
    {
      icone: BellRing,
      titre: 'Touchez ici pour activer le son',
      texte:
        "À faire une fois en arrivant : sans ce geste, le téléphone bloque l'alarme des nouvelles commandes.",
      cible: 'son',
      page: '/',
    },
    {
      icone: ClipboardList,
      titre: 'Vos commandes arrivent ici',
      texte:
        "Chaque nouvelle commande sonne jusqu'à ce que vous touchiez « Accepter » (ou « Refuser »). Une fois le plat prêt, touchez « Prête » : les livreurs sont prévenus.",
      cible: 'nav-commandes',
      page: '/',
    },
    {
      icone: UtensilsCrossed,
      titre: 'Votre menu est ici',
      texte: 'Touchez « Menu » pour rendre un plat indisponible quand il manque, ou changer un prix.',
      cible: 'nav-menu',
      page: '/',
    },
    {
      icone: BarChart3,
      titre: 'Vos ventes sont ici',
      texte: 'Touchez « Ventes » pour voir vos chiffres du jour et de la semaine.',
      cible: 'nav-ventes',
      page: '/',
    },
    {
      icone: Settings,
      titre: 'Vos réglages',
      texte: "Touchez « Réglages » pour vos horaires et vos informations. Vous y trouverez aussi « Revoir le guide de démarrage ».",
      cible: 'nav-reglages',
      page: '/',
    },
  ];
}
// One flag per account: a phone is often shared (family, livreurs).
const CLE = 'chapexpress-partenaires-guide-vu';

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
