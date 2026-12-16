# Service Courses express

Commissions diverses à la demande : dépôt/retrait de documents, achat simple dans une
boutique précise, retrait d'un produit déjà payé, démarche de proximité.

## Parcours client pas à pas

```mermaid
flowchart TD
    A[Accueil : choix du service Courses express] --> B[Description libre de la commission\nquoi faire, où aller, quoi récupérer/déposer\nphotos et pièces jointes facultatives]
    B --> C[Définition des étapes multi-arrêts\nex : retirer un document au point A puis le déposer au point B]
    C --> D[Estimation du tarif\ndistance + nombre d'arrêts]
    D --> E[Validation du prix par le client avant confirmation]
    E --> F[Confirmation de la commission]
    F --> G[Attribution d'un livreur]
    G --> H[Échange direct client ↔ livreur\nappel ou messagerie intégrée pour préciser la demande]
    H --> I[Exécution étape par étape]
    I --> J[Commission terminée]
```

## Machine à états

```mermaid
stateDiagram-v2
    [*] --> Confirmee
    Confirmee --> EnCours : livreur attribué et parti
    EnCours --> EtapeRealisee : une étape complétée
    EtapeRealisee --> EtapeRealisee : étape suivante
    EtapeRealisee --> Terminee : dernière étape complétée
    Confirmee --> Annulee
    EnCours --> Litige : tâche irréalisable, refus, description ambiguë
    Litige --> [*]
    Terminee --> [*]
    Annulee --> [*]
```

## Règles métier

- **Description libre obligatoire** de la commission ; photos et pièces jointes
  facultatives pour préciser la tâche.
- **Multi-arrêts** : une commission peut comporter plusieurs étapes (récupération en
  A, dépôt en B, etc.), chacune suivie individuellement.
- **Prix validé avant confirmation** : le tarif est estimé sur la distance et le
  nombre d'arrêts, et doit être accepté par le client avant que la commission ne soit
  confirmée.
- **Canal direct client ↔ livreur** : appel ou messagerie intégrée pour clarifier la
  demande en cours d'exécution.
- **Droit de refus** du livreur (et du dispatcher) sur une commission jugée illicite,
  dangereuse ou hors périmètre (voir [regles-gestion.md](regles-gestion.md) RG-16).
- **Validation manuelle des commissions inhabituelles** par le dispatcher (voir
  [regles-gestion.md](regles-gestion.md) RG-11).

## Implémentation backend (2026-08-27)

Voir [api-courses-express.md](api-courses-express.md) pour le contrat complet
des endpoints. Décisions prises pendant l'implémentation :

- **Statut `litige`** : atteignable uniquement depuis `en_cours`, strictement
  conforme à la machine à états ci-dessus, déclaré par le livreur lui-même
  sans validation dispatcher (aucun back-office) — même principe que Colis et
  Emplettes.
- **Auto-boucle "étape suivante"** : une étape peut être réalisée tant que la
  commande est `en_cours` ou `etape_realisee` (les deux "en cours
  d'exécution"), jamais depuis `confirmee`/`terminee`/`litige`/`annulee`.
  Réaliser une étape déjà réalisée est refusé (409), pas de double comptage.
- **Tarification** : depuis le 13/10, frais du quartier le plus cher parmi les
  arrêts × nombre d'arrêts (chaque arrêt a un quartier obligatoire) — voir
  [regles-gestion.md](regles-gestion.md) RG-08. Remplace le tarif de base par
  zone + majoration par arrêt.

## Cas limites

- **Description insuffisante ou ambiguë** : le canal d'échange direct client↔livreur
  sert à clarifier ; en dernier recours, escalade au dispatcher.
- **Étape supplémentaire découverte en cours d'exécution** (ex. il faut faire la
  queue à un guichet non anticipé) : renégociation du prix ou du délai —
  **[À ARBITRER]**, non détaillé dans le cahier des charges.
- **Tâche irréalisable telle que décrite** (boutique fermée, document introuvable) :
  traité comme incident par le dispatcher.
- **Client injoignable pendant l'exécution** : traité comme incident générique (voir
  [regles-gestion.md](regles-gestion.md) RG-12).
- **Achat impliquant une avance de fonds par le livreur** (« achat simple dans une
  boutique précise », repas d'un restaurant hors catalogue) : **décidé le
  2026-12-09**, voir « Course avec achat » ci-dessous.

## Course avec achat (décision du 2026-12-09)

Sert notamment au **repas d'un restaurant hors catalogue** : la page Repas du
client propose « Votre restaurant n'est pas dans la liste ? », qui ouvre le
formulaire Courses express pré-rempli (achat chez le restaurant puis livraison)
avec la case « Le livreur doit acheter quelque chose » cochée. Pas de mode
hors catalogue dans le service Repas : la commande reste `courses_express`.

```mermaid
stateDiagram-v2
    [*] --> AttentePrix : client, case achat cochée
    AttentePrix --> PrixPropose : un livreur envoie le prix de l'achat (lui est attribuée)
    PrixPropose --> Confirmee : le client accepte le total (achat + course)
    PrixPropose --> Annulee : le client refuse
    AttentePrix --> Annulee
    Confirmee --> EnCours : paiement engagé (MM payé ou espèces), le livreur démarre
```

- **Le livreur valide avant que le client paie** : la course est proposée aux
  livreurs de la zone dès sa création, sans paiement. Le premier qui envoie un
  prix se la voit attribuer (atomique, 409 pour les suivants).
- **Total = prix de l'achat + tarif de la course** (code promo éventuel appliqué
  sur la course seule). Payé par le client à ChapExpress : Mobile Money après
  acceptation (le délai d'expiration de 30 min court depuis l'acceptation), ou
  espèces à la remise.
- **Avance livreur (RG-02)** : le livreur avance l'achat ; l'envoi du prix est
  refusé s'il dépasse son plafond d'avance. L'achat compte dans son avance en
  cours de `prix_propose` à la fin de la course.
- **Remboursement de l'avance au livreur quand le client a payé en Mobile
  Money** : non outillé (même limite que les Emplettes payées par avance) —
  aucun mouvement de portefeuille ne trace ce que ChapExpress doit au livreur.
  En espèces, le total encaissé entre dans sa caisse comme aujourd'hui.

## Flux financier

1. Le client valide un tarif estimé (distance + nombre d'arrêts) avant confirmation.
2. Paiement selon le socle commun : Mobile Money ou espèces à la livraison/remise
   finale.
3. Achat pour le compte du client : le livreur en fixe le prix avant tout
   paiement, le client accepte puis paie achat + course — voir « Course avec
   achat » ci-dessus.
4. Le montant encaissé en espèces par le livreur entre dans son rapprochement de
   caisse quotidien.

## Ce que voit le livreur

- Description libre de la tâche, avec photos/pièces jointes fournies par le client.
- Liste des étapes (multi-arrêts) à réaliser dans l'ordre, avec adresses.
- Montant à percevoir (le cas échéant) et tarif de la course.
- Bouton d'appel/messagerie direct vers le client.
- Mise à jour du statut étape par étape jusqu'à la finalisation.
- Itinéraires multi-arrêts ouverts dans Google Maps.
