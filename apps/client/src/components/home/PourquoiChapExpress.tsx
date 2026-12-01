import { ESPECES_ACTIF } from '@delivero/config/perimetre-v1';
import { Bike, MapPin, Radio, Smartphone, type LucideIcon } from 'lucide-react';

const ARGUMENTS: { icon: LucideIcon; titre: string; texte: string }[] = [
  {
    icon: Bike,
    titre: 'Livraison rapide',
    texte: 'Nos livreurs connaissent Natitingou : comptez environ 30 minutes en ville.',
  },
  {
    icon: MapPin,
    titre: 'Prix fixe par quartier',
    texte: 'Le prix de la livraison dépend de votre quartier, et vous le voyez avant de commander.',
  },
  {
    icon: Smartphone,
    titre: ESPECES_ACTIF ? 'Mobile Money ou espèces' : 'Paiement Mobile Money',
    texte: ESPECES_ACTIF
      ? 'Payez par Mobile Money à la commande ou en espèces à la livraison.'
      : 'Payez par Mobile Money à la commande, sans souci de monnaie.',
  },
  {
    icon: Radio,
    titre: 'Suivi en direct',
    texte: 'Suivez chaque étape de votre commande, du restaurant jusqu’à votre porte.',
  },
];

/** Home reassurance block: four short promises, each matching a real feature. */
export function PourquoiChapExpress() {
  return (
    <section aria-labelledby="titre-pourquoi" className="space-y-3">
      <h2 id="titre-pourquoi" className="font-heading text-xl font-extrabold tracking-tight md:text-2xl">
        Pourquoi commander avec ChapExpress ?
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {ARGUMENTS.map(({ icon: Icon, titre, texte }) => (
          <li key={titre} className="carte flex gap-3.5 p-4 lg:flex-col">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
              <Icon className="size-5.5" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-bold">{titre}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">{texte}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
