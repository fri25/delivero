# DNS — chapexpress.com → serveur ChapExpress actuel

IP publique du VPS actuel : **72.60.46.122**

## À transmettre au client (propriétaire du domaine)

Créer chez le registrar de `chapexpress.com` (ou chez le fournisseur DNS) les
enregistrements **A** suivants, tous pointés vers la même IP `72.60.46.122`
(TTL recommandé : 300 s / 5 min) :

| Type | Nom (host)        | Valeur (IP)    | Usage                          |
|------|-------------------|----------------|--------------------------------|
| A    | `@`               | 72.60.46.122   | domaine racine (chapexpress.com) |
| A    | `www`             | 72.60.46.122   | www.chapexpress.com            |
| A    | `api`             | 72.60.46.122   | API NestJS                     |
| A    | `client`          | 72.60.46.122   | PWA client                     |
| A    | `livreur`         | 72.60.46.122   | PWA livreur                    |
| A    | `partenaires`     | 72.60.46.122   | PWA partenaires                |
| A    | `admin`           | 72.60.46.122   | Back-office admin              |

Notes pour le client :
- Pas besoin de créer de CNAME ni de MX pour que le site fonctionne.
- Supprimer d'éventuels enregistrements A/AAAA par défaut qui pointeraient
  ailleurs (parking du registrar) pour éviter les conflits.
- La propagation prend en général 5 à 30 min, parfois jusqu'à 24 h.
- Le certificat HTTPS est émis automatiquement côté serveur (Let's Encrypt)
  une fois le DNS propagé : ne pas activer de proxy/CDN (Cloudflare en mode
  proxy) pendant la mise en service, au risque de bloquer l'émission du cert.

## Côté serveur (à faire après propagation DNS)

1. Mettre à jour `deploy/.env` :
   ```
   API_DOMAIN="api.chapexpress.com"
   CLIENT_DOMAIN="client.chapexpress.com"
   LIVREUR_DOMAIN="livreur.chapexpress.com"
   PARTENAIRES_DOMAIN="partenaires.chapexpress.com"
   ADMIN_DOMAIN="admin.chapexpress.com"
   VITE_API_URL="https://api.chapexpress.com/api"
   CORS_ORIGINS="https://client.chapexpress.com,https://livreur.chapexpress.com,https://partenaires.chapexpress.com,https://admin.chapexpress.com"
   CLIENT_APP_URL="https://client.chapexpress.com"
   VAPID_SUBJECT="mailto:contact@chapexpress.com"
   COURRIEL_EXPEDITEUR="ChapExpress <notifications@chapexpress.com>"
   ```
2. Mettre à jour dans `deploy/docker-compose.yml` les règles Traefik
   `client-apex` / `redirect-to-client` (actuellement codées en dur sur
   `rapiliv.com`) pour rediriger `chapexpress.com` et `www.chapexpress.com`
   vers `https://client.chapexpress.com/...`.
3. Redéployer :
   ```
   cd deploy && ./deploy.sh
   ```
4. Mettre à jour les URLs externes : webhook FedaPay
   `https://api.chapexpress.com/api/paiements/webhook/fedapay`, UptimeRobot
   `https://api.chapexpress.com/api/health`.

## Vérification

```bash
dig +short api.chapexpress.com   # doit retourner 72.60.46.122
curl -sk https://api.chapexpress.com/api/health
```
