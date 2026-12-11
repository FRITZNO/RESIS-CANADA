# RESIS

Site de RESIS migré vers Next.js (App Router), React, TypeScript et Tailwind CSS 4. Les six pages et leurs fichiers médias sont inclus. Les anciens liens `.html` redirigent vers les nouvelles routes.

Le [guide technique du site](docs/Guide%20technique%20du%20site%20RESIS.docx) décrit le rôle de chaque page, les interactions React, le parcours du formulaire et les opérations de maintenance.

## Démarrage local

Depuis le dossier `resis-next`, avec Node.js 22 ou plus récent :

```powershell
npm ci
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000). Les pages et les médias sont disponibles sans configuration. La soumission du formulaire nécessite l’un des stockages ci-dessous.

```powershell
npm run typecheck
npm run build
npm start
```

## Contact avec PostgreSQL

1. Créer une base PostgreSQL et appliquer `db/migrations/001_create_contact_messages.sql`, par exemple avec `psql <URL_DE_CONNEXION> -v ON_ERROR_STOP=1 -f db/migrations/001_create_contact_messages.sql`.
2. Copier `.env.example` vers `.env.local`, renseigner `DATABASE_URL`, puis redémarrer Next.js. La variable reste côté serveur.
3. Depuis `/contact`, envoyer un message de test. L’API `POST /api/contact` valide les champs et confirme la réception après insertion dans `contact_messages`.

Le statut des demandes peut être suivi dans PostgreSQL après la migration additive. Voir le [guide d’application et de retour arrière](db/migrations/README.md).

Le [guide de l’espace privé](docs/ESPACE_PRIVE.md) décrit l’annuaire, l’administration et les essais dans une base locale isolée.

Les courriels de confirmation et la reprise des anciennes lignes Google Sheets sont à configurer séparément si souhaité.

## Compatibilité Google Sheets

Pour continuer à utiliser le script historique, renseigner `CONTACT_GOOGLE_SCRIPT_URL` dans `.env.local` et laisser `DATABASE_URL` vide. Le point d’entrée Next.js envoie les champs historiques au script et attend une réponse JSON `{ "success": true }` après l’écriture. Vérifier ce contrat côté Apps Script avant de basculer le formulaire. Avec `DATABASE_URL`, PostgreSQL reçoit les nouvelles demandes.

## Organisation

```text
src/app/             Pages, métadonnées et route POST /api/contact
src/components/      Navigation, carrousel, carte et formulaire React
src/styles/pages/    Styles Tailwind et CSS propres à chaque page
src/lib/             Données partagées et types du formulaire
src/server/          Validation, stockage et connexion PostgreSQL
db/migrations/       Schéma SQL versionné
public/              Images, vidéos et documents du site
```

Le contenu éditorial des pages se trouve dans les composants Next.js. Les messages du formulaire constituent le premier contenu stocké en base.
