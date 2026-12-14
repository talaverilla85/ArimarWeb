ALTER TABLE public.navidad_products DROP CONSTRAINT navidad_products_category_check;
ALTER TABLE public.navidad_products ADD CONSTRAINT navidad_products_category_check CHECK (category IN ('entrantes','pates','ensaladas','salsas','principales','asados','guarniciones','postres'));
INSERT INTO public.navidad_products(category,name,unit,price_cents,visible,active,sort_order)
SELECT 'postres',d.name,'Ración',500,true,false,d.pos FROM (VALUES ('Tarta de queso',10),('Mousse de limón',20),('Mousse de chocolate',30)) AS d(name,pos)
WHERE NOT EXISTS (SELECT 1 FROM public.navidad_products p WHERE lower(p.name)=lower(d.name) AND NOT p.archived);
UPDATE public.navidad_products SET portions_min=1,portions_max=2,servings='1 como plato único o 2 con entrantes y ensaladas' WHERE category='principales' AND name='Solomillo de cerdo' AND servings IN ('Para 2 personas','Para 2 personas con entrantes y ensaladas') AND portions_min=2 AND portions_max=2 AND NOT archived;
