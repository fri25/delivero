import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CoursesExpressInfo } from './CoursesExpressInfo';
import {
  usePrendreEnChargeCoursesExpress,
  useProposerPrixCoursesExpress,
} from '@/api/commandes-courses-express';
import { ApiError } from '@/api/client';
import type { CommandeCoursesExpress } from '@/api/types';

export function CoursesExpressDisponibleCard({ commande }: { commande: CommandeCoursesExpress }) {
  const prendreEnCharge = usePrendreEnChargeCoursesExpress();

  if (commande.statut === 'attente_prix') return <ChiffrerAchat commande={commande} />;

  return (
    <div className="space-y-3 p-4">
      <CoursesExpressInfo commande={commande} />
      <p className="text-xs text-muted-foreground">
        {commande.etapes.length} étape{commande.etapes.length > 1 ? 's' : ''}
      </p>
      <Button
        size="lg"
        className="w-full"
        disabled={prendreEnCharge.isPending}
        onClick={() => {
          prendreEnCharge.mutate(commande.id, {
            onSuccess: () => toast.success('Course prise en charge.'),
            onError: (error) => {
              // La liste est déjà rafraîchie par onSettled (voir
              // api/commandes-courses-express.ts) : cette course va disparaître.
              if (error instanceof ApiError && error.statusCode === 409) {
                toast.error('Cette course vient d’être prise en charge par un autre livreur.');
                return;
              }
              toast.error(error.message);
            },
          });
        }}
      >
        Prendre cette course
      </Button>
    </div>
  );
}

/**
 * Course with a purchase (e.g. a meal from a restaurant outside the
 * catalogue): the livreur finds the price and sends it; the client accepts
 * and pays before the course starts. Sending the price assigns it to him.
 */
function ChiffrerAchat({ commande }: { commande: CommandeCoursesExpress }) {
  const proposerPrix = useProposerPrixCoursesExpress();
  const [montant, setMontant] = useState('');
  const valeur = Number(montant);
  const valide = Number.isInteger(valeur) && valeur > 0;
  const champId = `prix-achat-${commande.id}`;

  return (
    <div className="space-y-3 p-4">
      <CoursesExpressInfo commande={commande} />
      <p className="rounded-md bg-primary/5 px-3 py-2 text-sm">
        Achat à faire pour le client : renseignez-vous sur le prix (appel, passage), puis envoyez-le. Le client
        valide et paie avant que vous fassiez l’achat.
      </p>
      <div className="space-y-1.5">
        <Label htmlFor={champId}>Prix de l’achat (FCFA)</Label>
        <Input
          id={champId}
          inputMode="numeric"
          placeholder="Ex. 2500"
          value={montant}
          onChange={(event) => setMontant(event.target.value.replace(/\D/g, ''))}
        />
      </div>
      <Button
        size="lg"
        className="w-full"
        disabled={!valide || proposerPrix.isPending}
        onClick={() => {
          proposerPrix.mutate(
            { id: commande.id, montantAchat: valeur },
            {
              onSuccess: () => toast.success('Prix envoyé au client. Attendez sa validation avant d’acheter.'),
              onError: (error) => {
                if (error instanceof ApiError && error.statusCode === 409) {
                  toast.error('Un autre livreur a déjà envoyé un prix pour cette course.');
                  return;
                }
                toast.error(error.message);
              },
            },
          );
        }}
      >
        Envoyer le prix au client
      </Button>
    </div>
  );
}
