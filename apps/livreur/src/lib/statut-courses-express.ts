import type { StatutCoursesExpress } from '@/api/types';

export const STATUT_COURSES_EXPRESS_LABELS: Record<StatutCoursesExpress, string> = {
  attente_prix: 'Prix à trouver',
  prix_propose: 'Prix envoyé au client',
  confirmee: 'Confirmée',
  en_cours: 'En cours',
  etape_realisee: 'Étape réalisée',
  terminee: 'Terminée',
  litige: 'Litige',
  annulee: 'Annulée',
};
