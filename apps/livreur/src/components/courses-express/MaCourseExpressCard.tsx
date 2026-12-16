import { ExternalLink } from 'lucide-react';
import { CoursesExpressInfo } from './CoursesExpressInfo';
import { EtapeRealisationRow } from './EtapeRealisationRow';
import { LitigeCoursesExpressForm } from './LitigeCoursesExpressForm';
import { formatPrixFcfa, googleMapsRouteUrl } from '@/lib/format';
import type { CommandeCoursesExpress } from '@/api/types';

export function MaCourseExpressCard({ commande }: { commande: CommandeCoursesExpress }) {
  // Course with a purchase accepted but not paid yet: do not buy anything.
  const attentePaiement =
    commande.statut === 'confirmee' &&
    commande.commande.paiement?.mode === 'mobile_money' &&
    ['en_attente', 'echoue'].includes(commande.commande.paiement.statut);
  const pointageBloque = commande.statut !== 'en_cours' && commande.statut !== 'etape_realisee';
  // Le backend n'autorise le litige que depuis en_cours (voir
  // commandes-courses-express.service.ts) — pas depuis etape_realisee, pour
  // rester strictement fidèle à la machine à états du cahier des charges.
  const peutSignalerLitige = commande.statut === 'en_cours';

  // Itinéraire recalculé sur les seules étapes restantes, dans l'ordre, pour
  // rester pertinent au fil de la progression du livreur (F-LIV-08).
  const etapesRestantes = commande.etapes
    .slice()
    .sort((a, b) => a.ordre - b.ordre)
    .filter((etape) => !etape.realisee);
  const derniereEtape = etapesRestantes[etapesRestantes.length - 1];

  return (
    <div className="space-y-3 p-4">

      <CoursesExpressInfo commande={commande} />

      {commande.avecAchat && commande.montantAchat && (
        <p className="text-sm">
          Achat : <span className="font-semibold">{formatPrixFcfa(commande.montantAchat)}</span>
          {commande.statut === 'prix_propose' && ' — en attente de la validation du client. N’achetez rien encore.'}
          {attentePaiement && ' — prix accepté, en attente du paiement Mobile Money du client.'}
        </p>
      )}

      {derniereEtape && (
        <a
          href={googleMapsRouteUrl(
            derniereEtape.adresse ?? derniereEtape.pointDeRepere,
            etapesRestantes.slice(0, -1).map((etape) => etape.adresse ?? etape.pointDeRepere),
          )}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-blue hover:underline"
        >
          Itinéraire complet ({etapesRestantes.length} arrêt{etapesRestantes.length > 1 ? 's' : ''}{' '}
          restant{etapesRestantes.length > 1 ? 's' : ''}) <ExternalLink className="size-3.5" />
        </a>
      )}

      <div>
        {commande.etapes.map((etape) => (
          <EtapeRealisationRow
            key={etape.id}
            commandeId={commande.id}
            etape={etape}
            disabled={pointageBloque}
          />
        ))}
      </div>

      {commande.statut === 'litige' && commande.motif && (
        <p className="rounded-md bg-destructive/10 px-2 py-1.5 text-sm text-destructive">
          {commande.motif}
        </p>
      )}

      {peutSignalerLitige && <LitigeCoursesExpressForm commandeId={commande.id} />}
    </div>
  );
}
