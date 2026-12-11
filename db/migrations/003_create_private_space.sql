BEGIN;

-- Schéma produit à partir de createPrivateAuth par Better Auth 1.7.30.
CREATE TABLE public.resis_auth_user (
  id text PRIMARY KEY, name text NOT NULL, email text NOT NULL UNIQUE,
  "emailVerified" boolean NOT NULL, image text,
  "createdAt" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  role text, banned boolean, "banReason" text, "banExpires" timestamptz
);

CREATE TABLE public.resis_auth_session (
  id text PRIMARY KEY, "expiresAt" timestamptz NOT NULL, token text NOT NULL UNIQUE,
  "createdAt" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" timestamptz NOT NULL,
  "ipAddress" text, "userAgent" text,
  "userId" text NOT NULL REFERENCES public.resis_auth_user (id) ON DELETE CASCADE,
  "impersonatedBy" text
);

CREATE TABLE public.resis_auth_account (
  id text PRIMARY KEY, "accountId" text NOT NULL, "providerId" text NOT NULL,
  "userId" text NOT NULL REFERENCES public.resis_auth_user (id) ON DELETE CASCADE,
  "accessToken" text, "refreshToken" text, "idToken" text,
  "accessTokenExpiresAt" timestamptz, "refreshTokenExpiresAt" timestamptz,
  scope text, password text, "createdAt" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamptz NOT NULL
);

CREATE TABLE public.resis_auth_verification (
  id text PRIMARY KEY, identifier text NOT NULL, value text NOT NULL,
  "expiresAt" timestamptz NOT NULL,
  "createdAt" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public.resis_auth_rate_limit (
  id text PRIMARY KEY, key text NOT NULL UNIQUE, count integer NOT NULL, "lastRequest" bigint NOT NULL
);

CREATE INDEX "resis_auth_session_userId_idx" ON public.resis_auth_session ("userId");
CREATE INDEX "resis_auth_account_userId_idx" ON public.resis_auth_account ("userId");
CREATE INDEX resis_auth_verification_identifier_idx ON public.resis_auth_verification (identifier);

CREATE TABLE public.resis_member_profiles (
  user_id text PRIMARY KEY REFERENCES public.resis_auth_user (id) ON DELETE RESTRICT,
  display_name text NOT NULL CHECK (char_length(btrim(display_name)) BETWEEN 1 AND 120),
  approved_function text CHECK (char_length(btrim(approved_function)) BETWEEN 1 AND 140),
  access_role text NOT NULL CHECK (access_role IN ('member', 'admin')),
  active boolean NOT NULL DEFAULT false
);

CREATE TABLE public.resis_home_announcement (
  singleton boolean PRIMARY KEY CHECK (singleton),
  title text NOT NULL CHECK (char_length(title) <= 100),
  body text NOT NULL CHECK (char_length(body) <= 600),
  visible boolean NOT NULL DEFAULT false,
  CHECK (NOT visible OR (char_length(btrim(title)) > 0 AND char_length(btrim(body)) > 0))
);

COMMIT;
