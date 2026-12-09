-- La web solo confecciona presupuestos por WhatsApp; no crea pedidos ni retiene stock.
BEGIN;
SELECT pg_advisory_xact_lock(20261207);
ALTER TABLE public.navidad_settings ADD COLUMN quote_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE public.navidad_products ADD COLUMN visible boolean NOT NULL DEFAULT false;
ALTER TABLE public.navidad_days ADD COLUMN quote_visible boolean NOT NULL DEFAULT true;
UPDATE public.navidad_products SET visible=true WHERE NOT archived AND price_cents IS NOT NULL;
ALTER TABLE public.navidad_products ADD CONSTRAINT navidad_products_visible_check CHECK(NOT visible OR (NOT archived AND price_cents IS NOT NULL AND length(trim(unit))>0));
UPDATE public.navidad_settings SET quote_enabled=true, enabled=false WHERE id=true;
COMMIT;
