# Suivi des demandes RESIS

La migration `002_add_contact_processing_status.sql` ajoute `processing_status` dans `public.contact_messages`. Les lignes présentes avant le premier passage conservent `NULL`, un suivi inconnu. Les futurs envois commencent à `new`. Une personne autorisée peut marquer une demande `processed` dans un outil PostgreSQL approuvé. Les deux valeurs sont contrôlées par une contrainte et le code actuel de `POST /api/contact` continue d’insérer les mêmes champs avant et après la migration.

## Préparer l’application sur Neon

1. Confirmer le projet, la branche et le nom de la base configurés pour l’environnement **Production** de Cloudflare Pages `resis-canada`. Vérifier que la session Neon directe atteint ce même projet, cette branche et cette base. Garder la chaîne de connexion dans le gestionnaire de secrets ou le client utilisé.
2. Examiner les métadonnées de `public.contact_messages`, ses contraintes et l’historique des migrations. Si la table est absente ou si `processing_status` existe avec une autre définition, traiter l’écart avant l’application. La migration `001` sert à l’installation sur une base neuve. Le statut de suivi est compatible avec l’identifiant de cette installation et celui de la migration Prisma historique.
3. Confirmer la fenêtre de restauration de la branche dans Neon et identifier la procédure et la personne habilitée à restaurer les données si nécessaire. Noter l’heure UTC du début de l’intervention. Une restauration complète après d’autres écritures demande de réconcilier les données ajoutées entre-temps.

Pour le contrôle préalable et la vérification finale, exécuter ces requêtes en lecture seule. Elles portent uniquement sur les métadonnées.

```sql
BEGIN READ ONLY;

SELECT current_database() AS database_name,
       to_regclass('public.contact_messages') AS contact_table,
       to_regclass('public._prisma_migrations') AS prisma_history_table;

SELECT column_name, data_type, is_nullable, column_default,
       is_identity
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'contact_messages'
ORDER BY ordinal_position;

SELECT conname, pg_get_constraintdef(oid) AS definition, convalidated
FROM pg_constraint
WHERE conrelid = to_regclass('public.contact_messages')
ORDER BY conname;

COMMIT;
```

## Appliquer une fois la cible confirmée

Dans une session `psql` connectée directement à la branche et à la base confirmées, depuis la racine du projet, charger uniquement le fichier suivant.

```psql
\set ON_ERROR_STOP on
\i db/migrations/002_add_contact_processing_status.sql
```

Le script utilise deux transactions. La première ajoute la colonne, le défaut pour les futurs envois et la contrainte. La seconde valide la contrainte sur les lignes existantes. Si une étape échoue, relever le message, vérifier les métadonnées et reprendre le script après résolution. Un nouveau passage conserve les statuts déjà saisis et valide le même résultat. Le script s’arrête si une colonne de même nom a une forme ou un défaut incompatibles ou si la contrainte de même nom a une autre définition.

Attendre dans les métadonnées une colonne `text` nullable, un défaut `'new'::text` et une contrainte `contact_messages_processing_status_check` validée qui accepte `new` et `processed`. La vérification de production peut se faire avec ces métadonnées et les pages publiques en lecture seule. Les essais du formulaire avec soumission se font sur une base de test.

## Retour arrière et exploitation

Le retour à la version applicative précédente conserve la colonne et l’historique. Son `INSERT` continue de fonctionner. En cas d’arrêt du suivi, retirer l’accès au suivi et conserver les données saisies. Une restauration de branche est réservée aux incidents qui touchent aux données et suit la procédure définie pendant la préparation.

Le statut est disponible en base. L’accès de traitement doit être limité aux personnes habilitées. Le lot ne nécessite ni interface publique de gestion, ni création de table, ni index supplémentaire. La durée de conservation reste à définir avec le responsable des demandes.
