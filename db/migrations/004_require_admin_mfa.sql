BEGIN;
SET LOCAL lock_timeout = '5s';

ALTER TABLE public.resis_auth_user
  ADD COLUMN IF NOT EXISTS "twoFactorEnabled" boolean DEFAULT false;
ALTER TABLE public.resis_auth_session
  ADD COLUMN IF NOT EXISTS "mfaVerified" boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.resis_auth_two_factor (
  id text PRIMARY KEY,
  secret text NOT NULL,
  "backupCodes" text NOT NULL,
  "userId" text NOT NULL UNIQUE REFERENCES public.resis_auth_user (id) ON DELETE CASCADE,
  verified boolean DEFAULT false,
  "failedVerificationCount" integer DEFAULT 0,
  "lockedUntil" timestamptz
);

COMMIT;
