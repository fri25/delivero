import { ESPECES_ACTIF } from '@delivero/config/perimetre-v1';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ChoiceCards } from '@/components/forms/ChoiceCards';
import { FormStep } from '@/components/forms/FormStep';
import { SubmitBar } from '@/components/forms/SubmitBar';
import { CartItemRow } from '@/components/cart/CartItemRow';
import { AddressPicker } from '@/components/adresses/AddressPicker';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useCreateCommandeRepas } from '@/api/commandes-repas';
import { useApresCreationCommande } from '@/api/paiements';
import { useAdresses } from '@/api/adresses';
import { ConnexionRequise } from '@/components/auth/ConnexionRequise';
import { CodePromoField } from '@/components/forms/CodePromoField';
import { apercuReduction, type PromotionVerifiee } from '@/lib/promotion';
import { formatPrixFcfa } from '@/lib/format';
import type { ModePaiement } from '@/api/types';

export function CartPage() {
  const token = useAuthStore((state) => state.token);
  const cart = useCartStore();
  const createCommande = useCreateCommandeRepas();
  const apresCreation = useApresCreationCommande();
  const envoiEnCours = createCommande.isPending || apresCreation.isPending;
  const { data: adresses } = useAdresses();

  const [adresseId, setAdresseId] = useState<string | null>(null);
  const [modePaiement, setModePaiement] = useState<ModePaiement>(
    ESPECES_ACTIF ? 'especes' : 'mobile_money',
  );
  const submissionLock = useRef(false);
  const [promotion, setPromotion] = useState<PromotionVerifiee | null>(null);

  const sousTotal = cart.items.reduce((sum, item) => sum + item.prixUnitaire * item.quantite, 0);
  // Décompte transparent (RG-08) : frais de livraison + 15 % de service,
  // calculés sur (plats + livraison) — même formule que côté API. Les frais
  // de livraison sont ceux du quartier de livraison (Q-28, 13/10).
  const quartierLivraison = token
    ? adresses?.find((adresse) => adresse.id === adresseId)?.quartierTarifaire
    : undefined;
  const fraisLivraison = quartierLivraison ? Number(quartierLivraison.fraisLivraison) : undefined;
  const fraisService =
    fraisLivraison !== undefined ? Math.round((sousTotal + fraisLivraison) * 0.15) : undefined;
  // Promo code (F-ADM-11): percentage on the dishes, or free delivery.
  const apercu = promotion ? apercuReduction(promotion, sousTotal, fraisLivraison ?? 0) : null;
  const reduction = apercu?.montant ?? 0;
  const total = sousTotal + (fraisLivraison ?? 0) + (fraisService ?? 0) - reduction;

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-md pt-4">
        <h1 className="titre-page">Votre panier est vide</h1>
        <p className="mt-2 text-[15px] text-muted-foreground">
          Choisissez un restaurant à Natitingou et ajoutez vos plats avec le bouton +.
        </p>
        <Button asChild className="mt-6 h-11 px-5 text-[15px] font-bold">
          <Link to="/repas">Voir les restaurants</Link>
        </Button>
      </div>
    );
  }

  const lignes = cart.items.map((item) => ({
    platId: item.platId,
    quantite: item.quantite,
    instructions: item.instructions,
  }));

  const commander = async () => {
    if (submissionLock.current || envoiEnCours) return;
    if (!token) return;
    if (!adresseId) {
      toast.error('Choisissez une adresse de livraison.');
      return;
    }
    if (!cart.restaurantId) {
      return;
    }

    submissionLock.current = true;
    try {
      const commande = await createCommande.mutateAsync({
        partenaireId: cart.restaurantId,
        adresseId,
        modePaiement,
        lignes,
        codePromo: promotion?.code,
      });
      cart.clear();
      apresCreation.continuer(commande, `/commandes/${commande.id}`, 'Commande envoyée au restaurant !');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'La commande n’a pas pu être envoyée. Réessayez.');
    } finally {
      submissionLock.current = false;
    }
  };

  // In form order: the SubmitBar names the first one.
  const manquant: string[] = [];
  if (token && !adresseId) manquant.push('adresse de livraison');
  if (token && adresseId && !quartierLivraison) manquant.push('quartier de l’adresse de livraison');
  if (!token) manquant.push('se connecter');
  if (apercu?.motif) manquant.push('code promo non valable : retirez-le');

  return (
    <div className="mx-auto max-w-2xl space-y-4 lg:max-w-6xl lg:space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="titre-page">Votre panier</h1>
          {cart.restaurantId && (
            <p className="mt-1 text-sm text-muted-foreground">
              Commande préparée par{' '}
              <Link to={`/restaurants/${cart.restaurantId}`} className="font-bold text-primary hover:underline">
                {cart.restaurantNom}
              </Link>
            </p>
          )}
        </div>
      </header>

      {!navigator.onLine && (
        <p role="status" className="rounded-lg border border-border bg-muted px-4 py-3 text-sm">
          Vous êtes hors ligne. Votre panier est conservé sur cet appareil ; vous pourrez commander dès le retour du
          réseau.
        </p>
      )}

      {/* Desktop: steps on the left, sticky summary on the right. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8">
        <div className="space-y-8">
          <FormStep numero={1} titre="Vos plats" complete>
            <div className="divide-y divide-border">
              {cart.items.map((item) => (
                <CartItemRow
                  key={item.platId}
                  item={item}
                  onUpdateQuantity={cart.updateQuantity}
                  onRemove={cart.removeItem}
                />
              ))}
            </div>
            {cart.restaurantId && (
              <div className="pt-2">
                <Link
                  to={`/restaurants/${cart.restaurantId}`}
                  className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
                >
                  <Plus className="size-4" aria-hidden="true" /> Ajouter d’autres plats
                </Link>
              </div>
            )}

            {/* Décompte transparent (RG-08). */}
            <dl className="space-y-2 rounded-xl bg-muted p-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <dt>Plats</dt>
                <dd className="font-medium text-foreground">{formatPrixFcfa(sousTotal)}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>
                  Livraison
                  {quartierLivraison && <span className="block text-xs text-muted-foreground/80">Quartier {quartierLivraison.nom}</span>}
                </dt>
                <dd className="shrink-0 font-medium text-foreground">
                  {fraisLivraison !== undefined ? formatPrixFcfa(fraisLivraison) : 'selon le quartier'}
                </dd>
              </div>
              <div className="flex justify-between gap-3 text-muted-foreground">
                <dt>
                  Frais de service ChapExpress
                  <span className="block text-xs text-muted-foreground/80">15 % des plats + livraison</span>
                </dt>
                <dd className="shrink-0 font-medium text-foreground">{fraisService !== undefined ? formatPrixFcfa(fraisService) : '—'}</dd>
              </div>
              {reduction > 0 && promotion && (
                <div className="flex justify-between gap-3 text-primary">
                  <dt>Code {promotion.code}</dt>
                  <dd className="shrink-0 font-semibold">− {formatPrixFcfa(reduction)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-border pt-2.5 text-foreground">
                <dt className="font-bold">Total à payer</dt>
                <dd className="text-xl font-bold tabular-nums">
                  {fraisLivraison !== undefined ? formatPrixFcfa(total) : '—'}
                </dd>
              </div>
            </dl>
            {cart.restaurantId && (
              <div className="mt-4">
                <CodePromoField
                  typeService="repas"
                  partenaireId={cart.restaurantId}
                  promotion={promotion}
                  apercu={apercu}
                  onChange={setPromotion}
                />
              </div>
            )}
          </FormStep>

          <FormStep
            numero={2}
            titre="Où livrer ?"
            aide="Le livreur se repère avec le point de repère : soyez précis."
            complete={manquant.length === 0}
          >
            {token ? (
              <AddressPicker value={adresseId} onChange={setAdresseId} />
            ) : (
              <ConnexionRequise />
            )}
          </FormStep>

          <FormStep numero={3} titre="Paiement">
            {/* Espèces retirées de la V1 : plus qu'un seul moyen, on annonce
                le paiement au lieu de simuler un choix (voir
                packages/config/perimetre-v1.ts). */}
            {ESPECES_ACTIF ? (
              <ChoiceCards
                name="Mode de paiement"
                colonnes={2}
                value={modePaiement}
                options={[
                  { value: 'mobile_money', label: 'Mobile Money', detail: 'Payé maintenant' },
                  { value: 'especes', label: 'Espèces', detail: 'Payé à la livraison' },
                ]}
                onChange={setModePaiement}
              />
            ) : (
              <p className="rounded-xl bg-secondary px-3 py-2.5 text-sm">
                <span className="font-medium">Mobile Money</span>
                <span className="text-muted-foreground">
                  {' '}
                  — vous payez à la confirmation ; le restaurant reçoit la commande dès le paiement reçu.
                </span>
              </p>
            )}
          </FormStep>
        </div>

        <SubmitBar
          titre="Votre commande"
          tarif={fraisLivraison !== undefined ? total : undefined}
          tarifLabel="Total à payer"
          manquant={manquant}
          enCours={envoiEnCours}
          libelle={ESPECES_ACTIF ? 'Commander' : 'Commander et payer'}
          onConfirmer={() => void commander()}
        />
      </div>
    </div>
  );
}
