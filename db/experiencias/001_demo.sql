CREATE TABLE IF NOT EXISTS experiencias_demo (
 id boolean PRIMARY KEY DEFAULT true CHECK(id),
 revision integer NOT NULL DEFAULT 0 CHECK(revision>=0),
 data jsonb NOT NULL CHECK(jsonb_typeof(data)='object'),
 updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE experiencias_demo IS 'Private sandbox for AriMar Experiencias; never used for real reservations or payments.';

CREATE TABLE IF NOT EXISTS experiencias_demo_media (id uuid PRIMARY KEY, mime text NOT NULL CHECK(mime IN ('image/jpeg','image/png','image/webp')), data bytea NOT NULL CHECK(octet_length(data) BETWEEN 1 AND 2097152), created_at timestamptz NOT NULL DEFAULT now());
