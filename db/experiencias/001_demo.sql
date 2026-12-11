CREATE TABLE IF NOT EXISTS experiencias_demo (
 id boolean PRIMARY KEY DEFAULT true CHECK(id),
 revision integer NOT NULL DEFAULT 0 CHECK(revision>=0),
 data jsonb NOT NULL CHECK(jsonb_typeof(data)='object'),
 updated_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE experiencias_demo IS 'Private sandbox for AriMar Experiencias; never used for real reservations or payments.';
