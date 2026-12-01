import { Info, TicketPercent } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { NouvellePromotionForm } from '@/components/promotions/NouvellePromotionForm';
import { useModifierPromotion, usePromotions, type Promotion } from '@/api/promotions';
import { formatPrixFcfa } from '@/lib/format';

const SERVICES: Record<string, string> = {
  repas: 'Repas',
  colis: 'Colis',
  courses_express: 'Courses express',
};

const jour = (iso: string) => new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeZone: 'Africa/Porto-Novo' }).format(new Date(iso));

function reduction(p: Promotion) {
  if (p.typeReduction === 'livraison_offerte') return 'Livraison offerte';
  return `−${p.valeurPourcentage} %${p.plafond ? ` (max ${formatPrixFcfa(p.plafond)})` : ''}`;
}

function validite(p: Promotion) {
  if (p.debutAt && p.finAt) return `${jour(p.debutAt)} → ${jour(p.finAt)}`;
  if (p.debutAt) return `dès le ${jour(p.debutAt)}`;
  if (p.finAt) return `jusqu’au ${jour(p.finAt)}`;
  return 'Sans limite';
}

function etat(p: Promotion): { label: string; classe: string } {
  const maintenant = Date.now();
  if (!p.actif) return { label: 'Désactivé', classe: 'bg-muted text-muted-foreground' };
  if (p.finAt && Date.parse(p.finAt) < maintenant) return { label: 'Expiré', classe: 'bg-muted text-muted-foreground' };
  if (p.debutAt && Date.parse(p.debutAt) > maintenant) return { label: 'À venir', classe: 'bg-amber-500/10 text-amber-700' };
  return { label: 'Actif', classe: 'bg-emerald-500/10 text-emerald-700' };
}

/** F-ADM-11 — promo codes: create, list, (de)activate. */
export function PromotionsPage() {
  const { data: promotions, isPending } = usePromotions();
  const modifier = useModifierPromotion();

  const basculer = (p: Promotion) =>
    modifier.mutate(
      { id: p.id, dto: { actif: !p.actif } },
      {
        onSuccess: () => toast.success(`Code ${p.code} ${p.actif ? 'désactivé' : 'réactivé'}.`),
        onError: (error) => toast.error(error.message),
      },
    );

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <TicketPercent className="size-4" />
          </span>
          <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">Codes promo</h1>
        </div>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          Réductions saisies par le client au moment de commander (Repas, Colis, Courses express).
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-card p-4 text-xs text-muted-foreground shadow-xs sm:text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" />
        <p>
          Le pourcentage et le montant minimum portent sur <strong className="font-semibold text-foreground">le prix des plats</strong> en
          Repas, et sur <strong className="font-semibold text-foreground">le prix de la course</strong> en Colis et Courses express. Un
          code payé par ChapExpress ne change rien à ce que touche le restaurant. Un code ne se supprime pas : désactivez-le.
        </p>
      </div>

      <NouvellePromotionForm />

      {isPending ? (
        <Skeleton className="h-40 w-full rounded-3xl" />
      ) : !promotions?.length ? (
        <div className="rounded-3xl border border-dashed border-border/80 bg-card p-10 text-center text-sm text-muted-foreground">
          Aucun code promo pour l’instant.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-border/60 bg-muted/40 text-left text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3.5">Code</th>
                  <th className="px-4 py-3.5">Réduction</th>
                  <th className="px-4 py-3.5">Service</th>
                  <th className="px-4 py-3.5">Payé par</th>
                  <th className="px-4 py-3.5">Minimum</th>
                  <th className="px-4 py-3.5">Validité</th>
                  <th className="px-4 py-3.5">Utilisations</th>
                  <th className="px-4 py-3.5">État</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {promotions.map((p) => {
                  const e = etat(p);
                  return (
                    <tr key={p.id} className={p.actif ? '' : 'opacity-70'}>
                      <td className="px-4 py-3">
                        <span className="font-mono font-bold">{p.code}</span>
                        {p.description && <div className="text-xs text-muted-foreground">{p.description}</div>}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">{reduction(p)}</td>
                      <td className="px-4 py-3">{p.typeService ? SERVICES[p.typeService] : 'Tous'}</td>
                      <td className="px-4 py-3">{p.partenaire ? p.partenaire.nom : 'ChapExpress'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{p.montantMinimum ? formatPrixFcfa(p.montantMinimum) : '—'}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{validite(p)}</td>
                      <td className="px-4 py-3 tabular-nums">{p._count.commandes}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${e.classe}`}>{e.label}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="rounded-xl"
                          disabled={modifier.isPending}
                          onClick={() => basculer(p)}
                        >
                          {p.actif ? 'Désactiver' : 'Réactiver'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
