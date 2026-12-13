CREATE TABLE IF NOT EXISTS public.experiencias_reales (
 event_key text PRIMARY KEY, revision integer NOT NULL DEFAULT 0,
 data jsonb NOT NULL CHECK(jsonb_typeof(data->'entries')='array'),
 updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.experiencias_reales(event_key,data) VALUES ('dulces-2026-12-17','{"capacity":12,"entries":[],"hits":[],"paused":false}'::jsonb) ON CONFLICT(event_key) DO NOTHING;
