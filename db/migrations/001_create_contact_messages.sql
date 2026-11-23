-- Migration initiale des messages de contact. La transaction applique la création en une seule opération.
BEGIN;

CREATE TABLE IF NOT EXISTS contact_messages (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 150),
  email text NOT NULL CHECK (char_length(email) BETWEEN 1 AND 254),
  phone text CHECK (char_length(phone) <= 50),
  -- Les codes doivent correspondre aux choix publics de src/lib/contact.ts.
  region text CHECK (region IN ('montreal', 'capitale', 'centre', 'estrie', 'autre')),
  subject text NOT NULL CHECK (subject IN ('membership', 'partnership', 'volunteer', 'info', 'event', 'other')),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 5000),
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMIT;
