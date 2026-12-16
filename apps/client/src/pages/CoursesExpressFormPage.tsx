import { ESPECES_ACTIF } from '@delivero/config/perimetre-v1';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChoiceCards } from '@/components/forms/ChoiceCards';
import { FormStep } from '@/components/forms/FormStep';
import { SubmitBar } from '@/components/forms/SubmitBar';
import { EtapeFormRow } from '@/components/courses-express/EtapeFormRow';
import { useAuthStore } from '@/stores/auth-store';
import { useZones } from '@/api/zones';
import {
  useCreateCommandeCoursesExpress,
} from '@/api/commandes-courses-express';
import { useApresCreationCommande } from '@/api/paiements';
import type { ModePaiement } from '@/api/types';
import { lireModele, type ModeleCoursesExpress } from '@/lib/recommander';
import { PhotoPicker } from '@/components/medias/PhotoPicker';
import { ConnexionRequise } from '@/components/auth/ConnexionRequise';
import { CodePromoField } from '@/components/forms/CodePromoField';
import { apercuReduction, type PromotionVerifiee } from '@/lib/promotion';
import { useQuartiers } from '@/api/quartiers';
import {
  CHOIX_QUARTIER_VIDE,
  choixQuartierComplet,
  quartierChoisi,
  tarifCoursesExpress,
  versApi,
  type ChoixQuartier,
} from '@/lib/quartiers';

interface EtapeDraft {
  description: string;
  pointDeRepere: string;
  adresse: string;
  quartier: ChoixQuartier;
}

function nouvelleEtape(): EtapeDraft {
  return { description: '', pointDeRepere: '', adresse: '', quartier: CHOIX_QUARTIER_VIDE };
}

/** Pickup at the restaurant then delivery to the client; zone left to the form. */
function modeleRepasHorsCatalogue(restaurant: string): ModeleCoursesExpress {
  const nom = restaurant.trim();
  return {
    zoneId: '',
    description: `Acheter un repas ${nom ? `chez « ${nom} »` : 'au restaurant'} : `,
    etapes: [
      { description: 'Commander et récupérer le repas', pointDeRepere: '', adresse: nom },
      { description: 'Me livrer le repas', pointDeRepere: '', adresse: '' },
    ],
  };
}

export function CoursesExpressFormPage() {
  const location = useLocation();
  const preRemplir = (location.state as { preRemplir?: ModeleCoursesExpress } | null)?.preRemplir;
  // F-CLI-07 : modèle passé par « Refaire cette course ».
  // Meal from a restaurant outside the catalogue, sent by the Repas page.
  const repasHorsCatalogue = (location.state as { repasHorsCatalogue?: { restaurant: string } } | null)
    ?.repasHorsCatalogue;
  const modele =
    preRemplir ??
    lireModele<ModeleCoursesExpress>(location.state) ??
    (repasHorsCatalogue ? modeleRepasHorsCatalogue(repasHorsCatalogue.restaurant) : undefined);
  const token = useAuthStore((state) => state.token);
  const { data: zones } = useZones();
  const createCommande = useCreateCommandeCoursesExpress();
  const apresCreation = useApresCreationCommande();

  const navigate = useNavigate();
  const [description, setDescription] = useState(modele?.description ?? '');
  // Purchase priced by a livreur before payment (meal outside the catalogue).
  const [avecAchat, setAvecAchat] = useState(Boolean(repasHorsCatalogue));
  const [photos, setPhotos] = useState<string[]>([]);
  const envoiEnCours = createCommande.isPending || apresCreation.isPending;
  const [photoEnCours, setPhotoEnCours] = useState(false);
  const [zoneId, setZoneId] = useState<string | null>(modele?.zoneId || null);
  const [etapes, setEtapes] = useState<EtapeDraft[]>(
    modele?.etapes?.length
      ? modele.etapes.map((etape) => ({
          ...etape,
          quartier: { quartierId: etape.quartierId ?? '', precision: '' },
        }))
      : [nouvelleEtape()],
  );
  const { data: quartiers } = useQuartiers();
  const [modePaiement, setModePaiement] = useState<ModePaiement>(
    ESPECES_ACTIF ? 'especes' : 'mobile_money',
  );

  const zoneUnique = zones?.length === 1 ? zones.at(0) : undefined;
  const effectiveZoneId = zoneId ?? zoneUnique?.id ?? null;

  const etapesValides = etapes.filter(
    (etape) =>
      etape.description.trim().length > 0 &&
      etape.pointDeRepere.trim().length > 0 &&
      choixQuartierComplet(etape.quartier, quartiers),
  );
  // Dearest stop neighbourhood × number of stops (Q-28); the server recomputes it.
  const tarifPlein = tarifCoursesExpress(
    etapesValides.map((etape) => Number(quartierChoisi(etape.quartier, quartiers)?.fraisLivraison ?? 0)),
  );
  // Promo code (F-ADM-11): the whole course price is the delivery.
  const [promotion, setPromotion] = useState<PromotionVerifiee | null>(null);
  const apercu = promotion && tarifPlein !== undefined ? apercuReduction(promotion, tarifPlein, tarifPlein) : null;
  const tarif = tarifPlein !== undefined ? tarifPlein - (apercu?.montant ?? 0) : undefined;

  const etapesEntamees = etapes.some((etape) => etape.description.trim() || etape.pointDeRepere.trim());

  // In form order: the SubmitBar names the first one.
  const manquant: string[] = [];
  if (!description.trim()) manquant.push('ce qu\'il faut faire');
  if (!effectiveZoneId) manquant.push('zone');
  if (etapesValides.length === 0)
    manquant.push(etapesEntamees ? "action, quartier et point de repère d'un arrêt" : 'au moins un arrêt');
  if (!token) manquant.push('se connecter');
  if (photoEnCours) manquant.push('envoi des photos en cours');
  if (apercu?.motif) manquant.push('code promo non valable : retirez-le');

  const majEtape = (index: number, patch: Partial<EtapeDraft>) => {
    setEtapes((current) => current.map((etape, i) => (i === index ? { ...etape, ...patch } : etape)));
  };

  const envoyer = () => {
    if (!effectiveZoneId) {
      toast.error('Choisissez une zone.');
      return;
    }

    const course = {
      description: description.trim(),
      photoUrls: photos,
      zoneId: effectiveZoneId,
      modePaiement,
      codePromo: promotion?.code,
      avecAchat,
      etapes: etapesValides.map((etape) => ({
        description: etape.description.trim(),
        pointDeRepere: etape.pointDeRepere.trim(),
        adresse: etape.adresse.trim() || undefined,
        ...versApi(etape.quartier),
      })),
    };

    createCommande.mutate(
      course,
      {
        onSuccess: (commande) => {
          const lien = `/courses-express/commandes/${commande.id}`;
          if (commande.avecAchat) {
            // Nothing to pay yet: the livreur prices the purchase first.
            toast.success('Demande envoyée : un livreur va vous indiquer le prix.');
            navigate(lien);
            return;
          }
          apresCreation.continuer(commande, lien, 'Course envoyée !');
        },
        onError: (error) => toast.error(error.message),
      },
    );
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4 lg:max-w-6xl lg:space-y-6">
      <div>
        <h1 className="titre-page">Faire une course</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Retirer un document, déposer un paquet, une démarche en ville : décrivez la tâche, un livreur y va pour
          vous.
        </p>
      </div>
      {preRemplir && (
        <p className="rounded-xl bg-secondary px-3 py-2 text-sm text-foreground">
          Les informations de votre ancienne course ont été reprises. Vérifiez chaque étape avant de confirmer.
        </p>
      )}
      {repasHorsCatalogue && (
        <p className="rounded-xl bg-secondary px-3 py-2 text-sm text-foreground">
          Repas d'un restaurant hors de notre liste : indiquez les plats et les quantités, puis le quartier du
          restaurant et le vôtre. Un livreur vous indique le prix du repas : vous ne payez qu’après l’avoir accepté.
        </p>
      )}

      {/* Desktop: steps on the left, sticky summary on the right. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-8">
        <div className="space-y-4">
          <FormStep numero={1} titre="Que faut-il faire ?" complete={description.trim().length > 0}>
            <div className="space-y-1.5">
              <Label htmlFor="description" className="sr-only">
                Description de la course
              </Label>
              <Textarea
                id="description"
                rows={3}
                placeholder="Ex. Retirer un document au guichet A et le déposer au bureau B avant 17h."
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                required
              />
            </div>
            <PhotoPicker
              usage="courses"
              max={3}
              label="Photos utiles (facultatif) : document, article, lieu"
              value={photos}
              onChange={setPhotos}
              onEnvoiChange={setPhotoEnCours}
            />
            <label className="flex min-h-11 items-start gap-3 rounded-xl border border-border px-3 py-2.5 text-sm">
              <Checkbox
                className="mt-0.5"
                checked={avecAchat}
                onCheckedChange={(checked) => setAvecAchat(checked === true)}
              />
              <span>
                <span className="font-medium">Le livreur doit acheter quelque chose</span>
                <span className="text-muted-foreground">
                  {' '}
                  — un repas, un article : il vous indique le prix, vous validez, puis vous payez l’achat et la course.
                </span>
              </span>
            </label>
          </FormStep>

          <FormStep
            numero={2}
            titre="Où le livreur doit-il aller ?"
            aide="Un arrêt par lieu, dans l'ordre. Prix : le quartier le plus cher × le nombre d'arrêts."
            complete={etapesValides.length > 0 && Boolean(effectiveZoneId)}
          >
            {zones && zones.length > 1 && (
              <div className="space-y-1.5">
                <Label>Zone</Label>
                <Select value={zoneId ?? undefined} onValueChange={setZoneId}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choisir une zone" />
                  </SelectTrigger>
                  <SelectContent>
                    {zones.map((zone) => (
                      <SelectItem key={zone.id} value={zone.id}>
                        {zone.nom}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <ol className="space-y-3">
              {etapes.map((etape, index) => (
                <EtapeFormRow
                  key={index}
                  index={index}
                  description={etape.description}
                  pointDeRepere={etape.pointDeRepere}
                  adresse={etape.adresse}
                  quartier={etape.quartier}
                  onQuartierChange={(value) => majEtape(index, { quartier: value })}
                  onDescriptionChange={(value) => majEtape(index, { description: value })}
                  onPointDeRepereChange={(value) => majEtape(index, { pointDeRepere: value })}
                  onAdresseChange={(value) => majEtape(index, { adresse: value })}
                  onRemove={() => setEtapes((current) => current.filter((_, i) => i !== index))}
                  canRemove={etapes.length > 1}
                />
              ))}
            </ol>
            <Button
              type="button"
              variant="outline"
              className="w-full border-dashed"
              onClick={() => setEtapes((current) => [...current, nouvelleEtape()])}
            >
              <Plus /> Ajouter un arrêt
            </Button>
          </FormStep>

          {!token && (
            <FormStep
              numero={3}
              titre="Votre compte"
              aide="Pour recevoir le suivi et être joint par le livreur."
              complete={false}
            >
              <ConnexionRequise />
            </FormStep>
          )}

          <FormStep numero={token ? 3 : 4} titre="Paiement">
            {ESPECES_ACTIF ? (
              <ChoiceCards
                name="Mode de paiement"
                colonnes={2}
                value={modePaiement}
                options={[
                  {
                    value: 'mobile_money',
                    label: 'Mobile Money',
                    detail: avecAchat ? 'Payé une fois le prix accepté' : 'Payé maintenant',
                  },
                  { value: 'especes', label: 'Espèces', detail: 'Payé à la remise' },
                ]}
                onChange={setModePaiement}
              />
            ) : (
              <p className="rounded-xl bg-secondary px-3 py-2.5 text-sm">
                <span className="font-medium">Mobile Money</span>
                <span className="text-muted-foreground">
                  {avecAchat
                    ? ' — vous payez une fois le prix accepté, depuis votre téléphone.'
                    : ' — vous payez à la confirmation, depuis votre téléphone.'}
                </span>
              </p>
            )}
            <div className="mt-4">
              <CodePromoField
                typeService="courses_express"
                promotion={promotion}
                apercu={apercu}
                onChange={setPromotion}
              />
            </div>
          </FormStep>

        </div>
        <SubmitBar
          titre="Votre course"
          tarif={tarif}
          tarifLabel={
            avecAchat
              ? 'Course, hors prix de l’achat'
              : apercu && apercu.montant > 0
                ? `Tarif avec ${promotion?.code}`
                : undefined
          }
          manquant={manquant}
          enCours={envoiEnCours}
          libelle={avecAchat ? 'Demander le prix' : 'Confirmer la course'}
          onConfirmer={envoyer}
        />
      </div>
    </div>
  );
}
