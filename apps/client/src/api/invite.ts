import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from './client';
import type { EtatPaiement } from './paiements';
import type { NoteInput } from './notations';
import type {
  CommandeColis,
  CommandeCoursesExpress,
  CommandeRepas,
  NotationResume,
} from './types';

// F-CLI-02 : suivi des commandes passées sans compte avant le 01/12 (la
// création sans compte est fermée). Every call goes through the signed
// tracking link (`jeton`), never through a session.

export type TypeServiceInvite = 'repas' | 'colis' | 'courses_express';

export type SuiviInvite =
  | { typeService: 'repas'; commandeServiceId: string; commande: CommandeRepas }
  | { typeService: 'colis'; commandeServiceId: string; commande: CommandeColis }
  | { typeService: 'courses_express'; commandeServiceId: string; commande: CommandeCoursesExpress };

const TERMINAUX = ['livree', 'livre', 'terminee', 'annulee', 'refusee', 'litige'];

export function useSuiviInvite(jeton: string | undefined) {
  return useQuery({
    queryKey: ['suivi-invite', jeton],
    queryFn: () => apiFetch<SuiviInvite>(`/invite/suivi/${jeton}`),
    enabled: Boolean(jeton),
    // No WebSocket for guests: poll while the order is in progress.
    refetchInterval: (query) => {
      const statut = query.state.data?.commande.statut;
      return statut && TERMINAUX.includes(statut) ? false : 10_000;
    },
    retry: (echecs, error) => (error as { statusCode?: number }).statusCode !== 404 && echecs < 3,
  });
}

function useActionInvite<TResult, TVariables = void>(
  jeton: string | undefined,
  requete: (jeton: string, variables: TVariables) => Promise<TResult>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: TVariables) => requete(jeton!, variables),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['suivi-invite', jeton] }),
  });
}

export function usePayerInvite(jeton: string | undefined) {
  return useActionInvite(jeton, (j) =>
    apiFetch<EtatPaiement & { url: string | null }>(`/invite/suivi/${j}/paiement/initier`, { method: 'POST' }).then(
      (etat) => {
        if (etat.url) window.location.assign(etat.url);
        return etat;
      },
    ),
  );
}

export function useSynchroniserPaiementInvite(jeton: string | undefined) {
  return useActionInvite(jeton, (j) =>
    apiFetch<EtatPaiement>(`/invite/suivi/${j}/paiement/synchroniser`, { method: 'POST' }),
  );
}

export function useAnnulerInvite(jeton: string | undefined) {
  return useActionInvite(jeton, (j) => apiFetch<unknown>(`/invite/suivi/${j}/annuler`, { method: 'PATCH' }));
}

export function useNoterInvite(jeton: string | undefined) {
  return useActionInvite(jeton, (j, notes: NoteInput[]) =>
    apiFetch<NotationResume[]>(`/invite/suivi/${j}/notations`, { method: 'POST', body: { notes } }),
  );
}
