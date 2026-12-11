# Espace privé RESIS

## Parcours

| Accès | Écran | Données et actions |
| --- | --- | --- |
| Visiteur | `/connexion` | Connexion commune à un compte préalablement provisionné. L’arrivée sur une page privée redirige vers la connexion. |
| Membre actif | `/membres` | Annuaire des membres actifs avec le nom d’affichage et la fonction associative approuvée, si elle est renseignée. |
| Administrateur actif | `/admin` | Demandes de contact paginées et classées par état, suivi et annonce d’accueil. L’annuaire est aussi accessible. |
| Visiteur | `/` | L’annonce n’apparaît que si sa visibilité est enregistrée dans cet environnement. Une panne de l’annonce laisse l’accueil accessible. |

L’onglet **Historique** regroupe les demandes dont le suivi était inconnu. Un administrateur peut les classer explicitement parmi les nouvelles ou les traitées. Les changements de suivi ne modifient aucun autre champ. L’annonce utilise deux champs de texte et une case de visibilité. L’aperçu reprend le même composant que l’accueil. **Rétablir l’accueil initial** remet l’annonce à l’état vide et masqué.

## Connexion et stockage

Better Auth 1.7.30 vérifie le mot de passe et gère une session PostgreSQL révocable, valable huit heures au maximum. Le cookie est réservé à l’hôte, HttpOnly, SameSite=Lax et Secure avec HTTPS. Le serveur relit la session et le rôle courant à chaque accès protégé. L’identifiant de session n’est pas contenu dans la réponse JSON. La connexion applique une limite persistante de cinq tentatives par minute par adresse, en utilisant l’en-tête Cloudflare de l’adresse cliente sur Pages. La déconnexion révoque la session courante. Les mutations exigent une origine identique à celle configurée, un corps JSON et le rôle adapté. Les réponses privées demandent l’absence de cache. Les courriels de connexion et les coordonnées des demandes restent hors de l’annuaire.

La migration `003` ajoute cinq tables réservées à Better Auth, les profils autorisés et une table à une seule ligne pour l’annonce. Elle s’applique une seule fois. Le suivi réutilise `public.contact_messages.processing_status` ajouté par `002`. Aucun import des tables historiques n’est nécessaire. La désactivation d’un profil retire l’accès à la prochaine requête. La procédure de départ consiste à le désactiver et à révoquer toutes ses sessions.

- [Guide Cloudflare de Better Auth](https://better-auth.com/docs/guides/cloudflare)
- [Sessions Better Auth](https://better-auth.com/docs/concepts/session-management)
- [Fonctions Cloudflare Pages et compatibilité Node.js](https://developers.cloudflare.com/pages/functions/)
- [Connexion PostgreSQL depuis le runtime Cloudflare](https://developers.cloudflare.com/workers/databases/connecting-to-databases/)
- [Limites Cloudflare Workers](https://developers.cloudflare.com/workers/platform/limits/)

## Exécuter les vérifications localement

1. Créer une base PostgreSQL vide nommée `resis_private_local` sur la boucle locale. Exécuter dans l’ordre `001`, `002`, puis `003` à partir de `db/migrations`. Cette base ne reçoit que des données fictives.
2. Renseigner dans le fichier ignoré `.env.local` un `RESIS_PRIVATE_MODE=local`, un `RESIS_PRIVATE_ORIGIN=http://127.0.0.1:3159`, l’URL de la base locale dans `RESIS_PRIVATE_DATABASE_URL` et `DATABASE_URL`, ainsi qu’un `BETTER_AUTH_SECRET` aléatoire d’au moins 32 caractères. Prévoir un secret différent par environnement.
3. Exécuter les commandes ci-dessous. Le script crée des identités et des mots de passe aléatoires et conserve des fiches fictives dans la base de test. Les options `RESIS_PLAYWRIGHT_PATH` et `RESIS_PLAYWRIGHT_EXE` désignent respectivement une installation de `playwright-core` et un navigateur Chromium local. Elles activent les vérifications visuelles et clavier dans le même groupe.

```sh
npm ci
npm run build
node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3159
# Dans un autre terminal
node --env-file=.env.local --experimental-strip-types scripts/test-private-space.mjs
```

Pour exécuter le bundle Cloudflare localement sous workerd, utiliser une version de Node compatible avec le CLI Cloudflare installé, dont Node 22.23.5, et FFmpeg. Copier uniquement les variables de test dans le fichier ignoré `.dev.vars` et mettre le port `3160` dans `RESIS_PRIVATE_ORIGIN`. Le build prépare une copie de la vidéo du pique-nique sous la limite de 25 MiB sans modifier le fichier source ou son URL.

```sh
npm run build:cloudflare
node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 3160 --strictPort
# Dans un autre terminal
node --env-file=.dev.vars --experimental-strip-types scripts/test-private-space.mjs
```

## Préparer une Preview Pages isolée

La Preview visée est l’alias de branche `espace-prive.resis-canada.pages.dev`, avec les réglages **Preview** uniquement. L’activation requiert une base PostgreSQL indépendante nommée `resis_private_preview`, vide avant migrations et réservée aux données fictives, une connexion Neon avec `sslmode=verify-full` et `nodejs_compat`. Vérifier l’endpoint et le nom de base avant d’appliquer les trois migrations. Renseigner les variables exclusivement dans les paramètres Preview. Les deux variables d’URL PostgreSQL doivent viser exactement cette même base. Le formulaire de cet environnement refuse tout repli vers Google Sheets ou une autre base si la configuration privée est incomplète. Exécuter le build sans secrets, utiliser le bundle et les fichiers statiques générés pour le projet Pages existant et limiter l’upload à l’alias Preview. Tester le parcours complet sur HTTPS, avec la limite CPU et les règles réseau de l’abonnement réellement utilisé. Le build local ne démontre pas ces conditions d’hébergement.

## Résultats du lot

Le même scénario fictif passe avec Next.js et avec le bundle Cloudflare dans workerd local. Il couvre les droits visiteur, membre et admin, les redirections, le cache privé, la protection d’origine, la limite de connexion, l’expiration et la révocation. Il vérifie aussi le formulaire public, les écritures de suivi et l’annonce avec PostgreSQL 16. Edge a exécuté les parcours avec clavier, en viewport mobile de 390 px et en viewport desktop de 1 440 px.

La [Preview Cloudflare](https://espace-prive.resis-canada.pages.dev/connexion) utilise une base réservée aux données fictives sur la branche Neon isolée `espace-prive`. La recette MFA utilise `resis_private_preview_mfa`. Le formulaire de cette Preview écrit uniquement dans cette base.

## Accès réel et retour arrière

Un opérateur habilité vérifie l’identité du membre avec l’association et fait approuver les champs de l’annuaire avant d’activer le profil. La création se fait côté serveur via `auth.api.createUser`, depuis un outil opérateur isolé. Le rôle applicatif est attribué explicitement dans `resis_member_profiles` et reste distinct du rôle du plugin Better Auth. Prévoir une procédure approuvée de remise d’un secret initial et de changement du mot de passe, puis de récupération et de révocation. Les routes d’administration du plugin ne sont pas routées depuis le navigateur.

Le MFA TOTP est obligatoire pour accéder à l’administration. Après la première connexion, l’administrateur confirme son mot de passe, saisit la clé dans son application d’authentification et valide un code. Chaque nouvelle connexion exige un code TOTP ou un code de secours à usage unique. La confirmation du second facteur est enregistrée sur la session et vérifiée côté serveur sur les pages et les mutations. Les appareils de confiance et la désactivation depuis le navigateur sont indisponibles.

Pour un accès réel, confirmer l’identité du membre et remettre un mot de passe initial unique par un canal privé. Faire compléter la configuration du MFA lors de cette remise pour les administrateurs. Remettre les codes de secours au seul titulaire et les ranger hors ligne. En cas de perte de tous les codes, vérifier l’identité hors du site avant une réinitialisation assistée. Un opérateur habilité désactive d’abord le profil et révoque ses sessions, puis réinitialise l’enrôlement dans une transaction avant de réactiver le profil.

La migration `004_require_admin_mfa.sql` ajoute la table TOTP et la preuve de vérification par session. Les anciens cookies ne permettent pas d’ouvrir le panneau. Appliquer `003` si les tables privées sont absentes, puis `004`. En production, configurer le rôle limité `resis_prod_app` sur le même endpoint et la même base que le formulaire, avec une URL PostgreSQL distincte et un secret Better Auth propre à la production. Le formulaire continue d’utiliser sa liaison `DATABASE_URL` existante. Pour un retour arrière, désactiver l’espace et conserver les tables. Si des comptes réels existent, préserver impérativement l’exigence MFA lors de tout retour arrière.

Pour suspendre l’espace, retirer l’activation et l’accès à sa Preview. Les tables et l’historique sont conservés. La remise à zéro de l’annonce restaure l’apparence de l’accueil dans le même environnement. Le formulaire historique garde son contrat lorsque le mode privé est désactivé.
