import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { usePrendreEnCharge } from '@/api/commandes';
import { usePrendreEnChargeColis } from '@/api/commandes-colis';
import { usePrendreEnChargeCoursesExpress } from '@/api/commandes-courses-express';
import { usePrendreEnChargeEmplettes } from '@/api/commandes-emplettes';
import type { Tache } from '@/api/taches';

/**
 * Course assigned by the dispatcher, not started yet: the livreur starts it
 * here (same API call as taking an available course).
 */
export function DemarrerCourse({ tache }: { tache: Tache }) {
  const repas = usePrendreEnCharge();
  const colis = usePrendreEnChargeColis();
  const express = usePrendreEnChargeCoursesExpress();
  const emplettes = usePrendreEnChargeEmplettes();
  const mutation = { repas, colis, courses_express: express, emplettes }[tache.service];

  // Course with a purchase: assigned when the livreur priced it, not by the
  // dispatch. It starts once the client has accepted (and paid, Mobile Money).
  if (tache.service === 'courses_express' && tache.commande.avecAchat) {
    const paiement = tache.commande.commande.paiement;
    if (paiement?.mode === 'mobile_money' && ['en_attente', 'echoue'].includes(paiement.statut)) return null;
  }
  const titre =
    tache.service === 'courses_express' && tache.commande.avecAchat
      ? 'Le client a accepté votre prix : vous pouvez faire l’achat.'
      : 'Le dispatch vous a attribué cette course.';

  return (
    <div className="space-y-2.5 border-b border-border/60 bg-primary/5 p-4 sm:p-5">
      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-primary" />
        <p className="text-xs sm:text-sm font-bold text-foreground">{titre}</p>
      </div>
      <Button
        size="lg"
        className="h-12 w-full rounded-xl text-base font-bold"
        disabled={mutation.isPending}
        onClick={() =>
          mutation.mutate(tache.id, {
            onSuccess: () => toast.success('Course démarrée.'),
            onError: (error) => toast.error(error.message),
          })
        }
      >
        {mutation.isPending ? 'Démarrage...' : 'Démarrer cette course'}
      </Button>
    </div>
  );
}
