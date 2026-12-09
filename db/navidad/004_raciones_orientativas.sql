-- Raciones editables; no cuentan las salsas y no se suman acompañamientos a los principales.
-- Pata y productos sin raciones en PDF: estimaciones de trabajo, no rendimiento confirmado.
-- Guarniciones a 300 g/persona: cálculo por peso en la interfaz.
BEGIN;
ALTER TABLE public.navidad_products ADD COLUMN portions_min integer CHECK(portions_min BETWEEN 1 AND 1000), ADD COLUMN portions_max integer CHECK(portions_max BETWEEN 1 AND 1000), ADD CONSTRAINT navidad_portions_pair_check CHECK((portions_min IS NULL AND portions_max IS NULL) OR (portions_min IS NOT NULL AND portions_max IS NOT NULL AND portions_min<=portions_max));
UPDATE public.navidad_products SET portions_min=1,portions_max=2 WHERE category IN ('entrantes','ensaladas') AND NOT archived;
UPDATE public.navidad_products SET portions_min=1,portions_max=1 WHERE name IN ('Bisque de langostinos','Carrilleras de cerdo','Vena asada (ración)','Bacalao con AOVE y ajo') AND NOT archived;
UPDATE public.navidad_products SET portions_min=4,portions_max=5 WHERE category='pates' AND NOT archived;
UPDATE public.navidad_products SET portions_min=2,portions_max=2 WHERE name IN ('Solomillo de cerdo','Costillas con barbacoa y miel') AND NOT archived;
UPDATE public.navidad_products SET portions_min=1,portions_max=2 WHERE name='Codillo de cerdo' AND NOT archived;
UPDATE public.navidad_products SET portions_min=6,portions_max=6 WHERE name='Bondiola de cerdo asada' AND NOT archived;
UPDATE public.navidad_products SET portions_min=20,portions_max=25 WHERE name='Pata asada' AND NOT archived;
COMMIT;
