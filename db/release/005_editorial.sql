-- Déploiement unique. Le test local utilise un cluster PostgreSQL éphémère.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL statement_timeout='15s';
DO $$ BEGIN
 IF NOT (
  (current_database()='neondb' AND current_user='neondb_owner'
   AND coalesce(current_setting('neon.project_id',true),'')='red-dream-55345897'
   AND coalesce(current_setting('neon.branch_id',true),'')='br-aged-sunset-bdjragmc'
   AND coalesce(current_setting('neon.endpoint_id',true),'')='ep-long-sea-bdutcmne')
  OR (current_database()='resis_private_local' AND current_user='resis_test' AND inet_server_addr()='127.0.0.1'::inet)
 ) THEN RAISE EXCEPTION 'Cible incorrecte'; END IF;
END $$;

CREATE TABLE public.resis_editions (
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
ALTER TABLE public.resis_editions ADD COLUMN blocks jsonb NOT NULL DEFAULT '{}'::jsonb CHECK(jsonb_typeof(blocks)='object');
CREATE UNIQUE INDEX resis_one_current ON public.resis_editions(series,state) WHERE state <> 'archived';
CREATE UNIQUE INDEX resis_one_header ON public.resis_editions(kind,state) WHERE kind IN ('newsHeader','activitiesHeader') AND state <> 'archived';
CREATE INDEX resis_editions_filter ON public.resis_editions(kind,state,updated DESC);

CREATE TABLE public.resis_member_log (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 actor text NOT NULL, target text NOT NULL, action text NOT NULL,
 happened timestamptz NOT NULL DEFAULT now()
);


-- Créer uniquement un nouveau compte membre. Les rôles, l'identifiant et le
-- fournisseur sont déterminés dans la fonction, jamais par le formulaire.
CREATE FUNCTION public.resis_add_member(
 p_actor text,p_name text,p_email text,p_hash text,p_job text,p_active boolean
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,pg_temp AS $$
DECLARE new_id text:=gen_random_uuid()::text;
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.resis_member_profiles WHERE user_id=p_actor AND active AND access_role='admin')
 THEN RAISE EXCEPTION 'Accès refusé'; END IF;
 INSERT INTO public.resis_auth_user(id,name,email,"emailVerified",role)
 VALUES(new_id,p_name,lower(p_email),false,'user');
 INSERT INTO public.resis_auth_account(id,"accountId","providerId","userId",password,"updatedAt")
 VALUES(gen_random_uuid()::text,new_id,'credential',new_id,p_hash,now());
 INSERT INTO public.resis_member_profiles(user_id,display_name,approved_function,access_role,active)
 VALUES(new_id,p_name,p_job,'member',p_active);
 INSERT INTO public.resis_member_log(actor,target,action)
 VALUES(p_actor,new_id,CASE WHEN p_active THEN 'Création active' ELSE 'Création inactive' END);
END $$;
REVOKE ALL ON FUNCTION public.resis_add_member(text,text,text,text,text,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.resis_add_member(text,text,text,text,text,boolean) TO resis_prod_app;
GRANT SELECT, INSERT, UPDATE ON public.resis_editions TO resis_prod_app;
GRANT SELECT, INSERT ON public.resis_member_log TO resis_prod_app;
GRANT USAGE ON SEQUENCE public.resis_member_log_id_seq TO resis_prod_app;
GRANT UPDATE(display_name,approved_function,active) ON public.resis_member_profiles TO resis_prod_app;
COMMIT;
