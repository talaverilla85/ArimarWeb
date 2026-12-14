CREATE TABLE IF NOT EXISTS public.arimar_hoy_visitas (
 dia date NOT NULL,
 navegador char(64) NOT NULL,
 vistas integer NOT NULL DEFAULT 1 CHECK (vistas > 0),
 PRIMARY KEY (dia,navegador)
);
