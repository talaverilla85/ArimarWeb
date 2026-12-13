CREATE TABLE IF NOT EXISTS public.arimar_avisos_web (
 id boolean PRIMARY KEY DEFAULT true CHECK (id),
 revision integer NOT NULL DEFAULT 0,
 config jsonb NOT NULL,
 updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.arimar_avisos_web(id,config) VALUES (true,'{"automatic":true,"notices":[]}'::jsonb) ON CONFLICT(id) DO NOTHING;
