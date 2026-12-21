-- Fiches sans accès, indépendantes du système de connexion et de l’annuaire.
-- Exécuter dans la transaction d’import après vérification de la cible.
CREATE TABLE public.resis_registry (
  given_name text NOT NULL CHECK (length(btrim(given_name)) BETWEEN 1 AND 100),
  family_name text NOT NULL CHECK (length(btrim(family_name)) BETWEEN 1 AND 100),
  membership text NOT NULL CHECK (membership IN ('régulier', 'associé')),
  import_batch uuid NOT NULL
);
CREATE UNIQUE INDEX resis_registry_name
  ON public.resis_registry (lower(btrim(family_name)), lower(btrim(given_name)));
REVOKE ALL ON public.resis_registry FROM PUBLIC;
GRANT SELECT ON public.resis_registry TO resis_prod_app;
