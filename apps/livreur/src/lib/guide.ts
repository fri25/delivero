import { Bike, CircleHelp, History, Inbox, Power, Wallet, WifiOff, type LucideIcon } from 'lucide-react';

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
      icone: Bike,
      titre: prenom ? `Bienvenue, ${prenom} !` : 'Bienvenue !',
      texte: 'Voici votre espace livreur ChapExpress. Suivez les flèches : on vous montre où toucher pour faire vos premières courses.',
      page: '/',
    },
    {
      icone: Power,
      titre: 'Touchez ici pour passer « Disponible »',
      texte:
        'Seuls les livreurs disponibles reçoivent des courses. Retouchez-le pour passer « Indisponible » pendant vos pauses et en fin de journée.',
      cible: 'disponibilite',
      page: '/',
    },
    {
      icone: Inbox,
      titre: 'Les nouvelles courses arrivent ici',
      texte:
        '« À prendre » : chaque nouvelle course arrive avec une alerte et une vibration. Touchez « Prendre cette course » sur sa carte. Prendre une course demande du réseau.',
      cible: 'nav-a-prendre',
      page: '/',
    },
    {
      icone: Bike,
      titre: 'Vos courses en cours sont ici',
      texte:
        "Une course que vous prenez ou que le dispatch vous attribue passe dans « En cours ». Touchez chaque étape quand elle est faite, jusqu'à la remise au client.",
      cible: 'nav-en-cours',
      page: '/',
    },
    {
      icone: WifiOff,
      titre: 'Pas de réseau ? Continuez',
      texte:
        'Sans connexion, vos actions sur une course en cours sont gardées dans le téléphone et envoyées dès le retour du réseau.',
    },
    {
      icone: History,
      titre: 'Vos courses terminées',
      texte: '« Historique » garde les courses des derniers jours.',
      cible: 'nav-historique',
      page: '/',
    },
    {
      icone: Wallet,
      titre: "Votre argent, c'est ici",
      texte:
        "« Portefeuille » montre l'argent encaissé à reverser à ChapExpress et votre plafond. Clôturez votre caisse chaque jour.",
      cible: 'nav-portefeuille',
      page: '/',
    },
    {
      icone: CircleHelp,
      titre: 'Revoir cette visite',
      texte: 'Touchez ce bouton « ? » à tout moment pour refaire la visite.',
      cible: 'revoir-guide',
      page: '/',
    },
  ];
}
// One flag per account: a phone is often shared (family, livreurs).
const CLE = 'chapexpress-livreur-guide-vu';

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
