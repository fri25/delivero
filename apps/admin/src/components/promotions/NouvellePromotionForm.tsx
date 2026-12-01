import { useState, type FormEvent } from 'react';
import { Loader2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePartenaires } from '@/api/partenaires';
import { useCreerPromotion, type ServicePromo, type TypeReduction } from '@/api/promotions';

const SELECT =
  'h-10 w-full rounded-xl border border-input bg-card px-3 text-sm font-medium text-foreground outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 shadow-xs cursor-pointer disabled:cursor-not-allowed disabled:opacity-60';

const VIDE = {
  code: '',
  description: '',
  typeReduction: 'pourcentage' as TypeReduction,
  valeurPourcentage: '',
  plafond: '',
  typeService: '' as ServicePromo | '',
  payeur: '', // '' = ChapExpress, otherwise restaurant id
  montantMinimum: '',
  debutAt: '',
  finAt: '',
};

const nombre = (valeur: string) => (valeur.trim() ? Number(valeur) : null);
// <input type="date"> gives "YYYY-MM-DD": start of day / end of day in Benin (UTC+1).
const debutJour = (jour: string) => (jour ? new Date(`${jour}T00:00:00+01:00`).toISOString() : null);
const finJour = (jour: string) => (jour ? new Date(`${jour}T23:59:59+01:00`).toISOString() : null);

/** F-ADM-11: create a promo code. */
export function NouvellePromotionForm() {
  const creer = useCreerPromotion();
  const { data: partenaires } = usePartenaires();
  const [f, setF] = useState(VIDE);
  const maj = (patch: Partial<typeof VIDE>) => setF((courant) => ({ ...courant, ...patch }));
  const payeRestaurant = f.payeur !== '';

  const envoyer = (event: FormEvent) => {
    event.preventDefault();
    creer.mutate(
      {
        code: f.code.trim(),
        description: f.description.trim() || null,
        typeReduction: f.typeReduction,
        valeurPourcentage: f.typeReduction === 'pourcentage' ? nombre(f.valeurPourcentage) : null,
        plafond: f.typeReduction === 'pourcentage' ? nombre(f.plafond) : null,
        typeService: payeRestaurant ? 'repas' : f.typeService || null,
        partenaireId: f.payeur || null,
        montantMinimum: nombre(f.montantMinimum),
        debutAt: debutJour(f.debutAt),
        finAt: finJour(f.finAt),
      },
      {
        onSuccess: (promotion) => {
          toast.success(`Code ${promotion.code} créé.`);
          setF(VIDE);
        },
        onError: (error) => toast.error(error.message),
      },
    );
  };

  return (
    <form onSubmit={envoyer} className="space-y-4 rounded-3xl border border-border/80 bg-card p-5 shadow-xs sm:p-6">
      <div className="flex items-center gap-2 border-b border-border/60 pb-3">
        <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Plus className="size-4" />
        </span>
        <div>
          <h2 className="font-heading text-sm font-bold text-foreground">Nouveau code promo</h2>
          <p className="text-xs text-muted-foreground">
            Le client le saisit au moment de commander. Le serveur vérifie et calcule la réduction.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5">
          <Label htmlFor="promo-code" className="text-xs font-semibold">Code *</Label>
          <Input
            id="promo-code"
            className="rounded-xl font-mono font-bold uppercase"
            value={f.code}
            onChange={(e) => maj({ code: e.target.value.toUpperCase() })}
            placeholder="BIENVENUE10"
            pattern="[A-Za-z0-9_\-]{3,20}"
            title="3 à 20 caractères : lettres, chiffres, - ou _"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="promo-type" className="text-xs font-semibold">Réduction *</Label>
          <select
            id="promo-type"
            className={SELECT}
            value={f.typeReduction}
            onChange={(e) => maj({ typeReduction: e.target.value as TypeReduction })}
          >
            <option value="pourcentage">Pourcentage</option>
            <option value="livraison_offerte">Livraison offerte</option>
          </select>
        </div>

        {f.typeReduction === 'pourcentage' ? (
          <>
            <div className="space-y-1.5">
              <Label htmlFor="promo-pct" className="text-xs font-semibold">Pourcentage *</Label>
              <Input
                id="promo-pct"
                type="number"
                min="1"
                max="100"
                className="rounded-xl font-mono"
                value={f.valeurPourcentage}
                onChange={(e) => maj({ valeurPourcentage: e.target.value })}
                placeholder="10"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="promo-plafond" className="text-xs font-semibold">Plafond (FCFA)</Label>
              <Input
                id="promo-plafond"
                type="number"
                min="1"
                step="50"
                className="rounded-xl font-mono"
                value={f.plafond}
                onChange={(e) => maj({ plafond: e.target.value })}
                placeholder="Sans plafond"
              />
            </div>
          </>
        ) : (
          <p className="self-end pb-2 text-xs text-muted-foreground sm:col-span-2">
            Repas : les frais de livraison sont offerts. Colis et Courses express : le prix de la course est offert.
          </p>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="promo-payeur" className="text-xs font-semibold">Qui paie la réduction ? *</Label>
          <select id="promo-payeur" className={SELECT} value={f.payeur} onChange={(e) => maj({ payeur: e.target.value })}>
            <option value="">ChapExpress</option>
            {partenaires?.map((p) => (
              <option key={p.id} value={p.id}>
                Restaurant : {p.nom}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="promo-service" className="text-xs font-semibold">Service</Label>
          <select
            id="promo-service"
            className={SELECT}
            value={payeRestaurant ? 'repas' : f.typeService}
            disabled={payeRestaurant}
            onChange={(e) => maj({ typeService: e.target.value as ServicePromo | '' })}
          >
            <option value="">Tous les services</option>
            <option value="repas">Repas</option>
            <option value="colis">Colis</option>
            <option value="courses_express">Courses express</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="promo-min" className="text-xs font-semibold">Montant minimum (FCFA)</Label>
          <Input
            id="promo-min"
            type="number"
            min="1"
            step="50"
            className="rounded-xl font-mono"
            value={f.montantMinimum}
            onChange={(e) => maj({ montantMinimum: e.target.value })}
            placeholder="Aucun"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="promo-desc" className="text-xs font-semibold">Description (vue par le client)</Label>
          <Input
            id="promo-desc"
            className="rounded-xl"
            value={f.description}
            onChange={(e) => maj({ description: e.target.value })}
            placeholder="Ex. Offre de lancement"
            maxLength={160}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="promo-debut" className="text-xs font-semibold">Valable du</Label>
          <Input id="promo-debut" type="date" className="rounded-xl" value={f.debutAt} onChange={(e) => maj({ debutAt: e.target.value })} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="promo-fin" className="text-xs font-semibold">Au (inclus)</Label>
          <Input id="promo-fin" type="date" className="rounded-xl" value={f.finAt} min={f.debutAt || undefined} onChange={(e) => maj({ finAt: e.target.value })} />
        </div>
      </div>

      {payeRestaurant && (
        <p className="rounded-xl bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
          Payé par le restaurant : le code ne vaut que chez lui, en Repas, et la réduction est déduite de ses ventes.
          Assurez-vous d’avoir son accord.
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" className="h-10 gap-1.5 rounded-xl font-bold" disabled={creer.isPending}>
          {creer.isPending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
          Créer le code
        </Button>
      </div>
    </form>
  );
}
