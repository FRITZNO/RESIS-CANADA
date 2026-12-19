# Publication de l’espace RESIS

Le domaine de référence est https://resis-canada.pages.dev. Le projet Pages reçoit un téléversement manuel sur sa branche de production main. La branche du dépôt est Version-JC-espace-prive. Un push Git seul ne déploie pas le site.

## Périmètre

Le serveur utilise les liaisons existantes de production et les mêmes identités Better Auth. Le rôle administrateur requiert la vérification MFA. L’activation d’un profil le rend visible aux membres avec son nom et sa fonction approuvée. Vérifier son identité et son accord puis convenir d’une remise privée d’un mot de passe unique. Le formulaire d’ajout n’envoie aucun courriel. Toute modification de rôle et toute suspension d’un administrateur restent hors du panneau.

Les textes, articles, annonces et documents gérés sont distincts de la Preview. Les textes initiaux et les documents publics déjà présents restent dans le dépôt. Vérifier les PDF avant publication, y compris leur contenu, leurs métadonnées et leur innocuité. Le serveur contrôle le format de base et sert une pièce jointe, sans antivirus intégré. Limites de 1 Mio par PDF et de 20 Mio en tout, archives comprises. Un document interne reste réservé aux admins. Les publications peuvent être retirées mais les copies déjà téléchargées restent accessibles aux destinataires.

La collecte des abonnements, les captures et les simulations de courriels restent en recette. Une vraie diffusion demande une configuration et une validation propres, décrites dans RECETTE_ATELIER.md.

## Exploitation

- Pour la cible existante qui possède déjà 001 à 004, appliquer une seule fois db/release/005_editorial.sql. Ne pas appliquer 005_preview_editorial.sql ni les droits de la Preview à la base réelle. Les contrôles SQL lient le script à la cible attendue. Le script crée deux tables et une fonction de création de membre. Il ne copie aucune ligne.
- Pour répéter les parcours de publication hors ligne, utiliser une instance PostgreSQL jetable sur 127.0.0.1, base resis_private_local, propriétaire resis_test, avec un rôle resis_prod_app reproduisant les droits applicatifs. Appliquer 001 à 004 puis le script de publication. Utiliser RESIS_PRIVATE_MODE=local et RESIS_LOCAL_RELEASE=1 pour le serveur local et le scénario scripts/recette-atelier.mjs. Utiliser uniquement des comptes éphémères.
- Après publication, contrôler les réponses des pages publiques, les redirections anonymes de /admin et /membres, le cache, la lecture vidéo partielle, le schéma et les droits. Ne pas créer de profil ni de demande de test sur le site en service.
- En cas d’incident, revenir au déploiement Pages 5156582f-99e5-4e96-845f-62cd7813a803 avec MFA. Laisser les ajouts de schéma et les données en place. L’ancien code ne dépend pas des nouvelles tables. Les nouvelles publications cesseront de s’afficher jusqu’au rétablissement de cette version.
