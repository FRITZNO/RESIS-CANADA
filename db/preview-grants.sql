-- Après 001 à 005, sur une base de démonstration dédiée et un rôle sans privilèges préexistant.
BEGIN;
DO $$ BEGIN
 IF current_database() <> 'resis_lab_editorial' THEN RAISE EXCEPTION 'Mauvaise base'; END IF;
END $$;
GRANT CONNECT ON DATABASE resis_lab_editorial TO resis_lab_editorial_app;
 GRANT USAGE ON SCHEMA public TO resis_lab_editorial_app;
 GRANT SELECT,INSERT,UPDATE,DELETE ON resis_auth_session,resis_auth_verification,resis_auth_rate_limit,resis_auth_two_factor TO resis_lab_editorial_app;
 GRANT SELECT,INSERT ON resis_auth_user,resis_auth_account,resis_member_profiles,resis_member_log,resis_campaigns,resis_captures TO resis_lab_editorial_app;
 GRANT UPDATE ("twoFactorEnabled","updatedAt") ON resis_auth_user TO resis_lab_editorial_app;
 GRANT UPDATE (display_name,approved_function,active) ON resis_member_profiles TO resis_lab_editorial_app;
 GRANT SELECT,INSERT,UPDATE ON resis_editions,resis_subscribers,resis_home_announcement TO resis_lab_editorial_app;
 GRANT SELECT,INSERT,UPDATE(processing_status) ON contact_messages TO resis_lab_editorial_app;
 GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO resis_lab_editorial_app;
COMMIT;
