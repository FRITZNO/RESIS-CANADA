-- Recette uniquement. Les documents restent privés dans la base de démonstration.
BEGIN;
DO $$ BEGIN
 IF current_database() NOT IN ('resis_lab_editorial','resis_private_local')
 THEN RAISE EXCEPTION 'Base de test requise'; END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.resis_editions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 series uuid NOT NULL DEFAULT gen_random_uuid(),
 kind text NOT NULL CHECK (kind IN ('news','activities','notice','newsHeader','activitiesHeader','pdf')),
 state text NOT NULL DEFAULT 'draft' CHECK (state IN ('draft','published','archived')),
 title text NOT NULL CHECK (length(title) BETWEEN 1 AND 120),
 body text NOT NULL CHECK (length(body) <= 5000),
 category text NOT NULL DEFAULT '' CHECK (length(category)<=80),
 event_day date,
 version text NOT NULL DEFAULT '' CHECK (length(version)<=40),
 internal boolean NOT NULL DEFAULT false,
 file_data bytea,
 updated timestamptz NOT NULL DEFAULT now(),
 CHECK (NOT internal OR state <> 'published'),
 CHECK ((kind='pdf' AND file_data IS NOT NULL AND octet_length(file_data) BETWEEN 64 AND 1048576)
 OR (kind<>'pdf' AND file_data IS NULL AND length(body)>0))
);
ALTER TABLE public.resis_editions ADD COLUMN IF NOT EXISTS blocks jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(blocks)='object');
CREATE UNIQUE INDEX IF NOT EXISTS resis_one_current ON public.resis_editions(series,state) WHERE state <> 'archived';
CREATE UNIQUE INDEX IF NOT EXISTS resis_one_header ON public.resis_editions(kind,state) WHERE kind IN ('newsHeader','activitiesHeader') AND state <> 'archived';
CREATE INDEX IF NOT EXISTS resis_editions_filter ON public.resis_editions(kind,state,updated DESC);

CREATE TABLE IF NOT EXISTS public.resis_member_log (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor text NOT NULL, target text NOT NULL, action text NOT NULL,
 happened timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.resis_subscribers (
 email text PRIMARY KEY CHECK (email=lower(email) AND email LIKE '%@example.test'),
 consent_at timestamptz NOT NULL,
 consent_version text NOT NULL DEFAULT 'annonces-v1',
 withdrawn_at timestamptz,
 unsubscribe_id uuid UNIQUE NOT NULL DEFAULT gen_random_uuid()
);
CREATE TABLE IF NOT EXISTS public.resis_campaigns (
 edition uuid PRIMARY KEY REFERENCES public.resis_editions(id),
 actor text NOT NULL, captured_at timestamptz NOT NULL DEFAULT now(),
 subject text NOT NULL, message text NOT NULL
);
CREATE TABLE IF NOT EXISTS public.resis_captures (
 edition uuid REFERENCES public.resis_campaigns(edition),
 recipient text REFERENCES public.resis_subscribers(email),
 unsubscribe_id uuid NOT NULL,
 PRIMARY KEY (edition,recipient)
);
COMMIT;