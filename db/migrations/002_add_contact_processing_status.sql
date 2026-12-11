-- La colonne est ajoutée sans défaut pour garder le suivi de l'historique inconnu.
BEGIN;
SET LOCAL lock_timeout = '5s';

ALTER TABLE public.contact_messages
  ADD COLUMN IF NOT EXISTS processing_status text;

DO $migration$
DECLARE
  column_definition record;
  status_constraint record;
BEGIN
  SELECT a.atttypid, a.attnotnull, a.attgenerated, a.attidentity,
         pg_get_expr(d.adbin, d.adrelid) AS default_expression
    INTO STRICT column_definition
    FROM pg_attribute AS a
    LEFT JOIN pg_attrdef AS d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
   WHERE a.attrelid = 'public.contact_messages'::regclass
     AND a.attname = 'processing_status'
     AND NOT a.attisdropped;

  IF column_definition.atttypid <> 'text'::regtype OR column_definition.attnotnull
     OR column_definition.attgenerated <> '' OR column_definition.attidentity <> '' THEN
    RAISE EXCEPTION 'La colonne contact_messages.processing_status existe dans un format incompatible.';
  END IF;

  IF column_definition.default_expression IS NULL THEN
    ALTER TABLE public.contact_messages ALTER COLUMN processing_status SET DEFAULT 'new';
  ELSIF column_definition.default_expression <> $$'new'::text$$ THEN
    RAISE EXCEPTION 'Le défaut de contact_messages.processing_status ne correspond pas à la migration.';
  END IF;

  SELECT c.contype, pg_get_expr(c.conbin, c.conrelid) AS check_expression
    INTO status_constraint
    FROM pg_constraint AS c
   WHERE c.conrelid = 'public.contact_messages'::regclass
     AND c.conname = 'contact_messages_processing_status_check';

  IF NOT FOUND THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT contact_messages_processing_status_check
      CHECK (processing_status IN ('new', 'processed')) NOT VALID;
  ELSIF status_constraint.contype <> 'c' OR status_constraint.check_expression IS DISTINCT FROM
    $$(processing_status = ANY (ARRAY['new'::text, 'processed'::text]))$$ THEN
    RAISE EXCEPTION 'La contrainte de suivi existante ne correspond pas à la migration.';
  END IF;
END;
$migration$;

COMMIT;

-- Évite de garder le verrou exclusif de l'ajout pendant le contrôle des lignes.
BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE public.contact_messages
  VALIDATE CONSTRAINT contact_messages_processing_status_check;
COMMIT;
