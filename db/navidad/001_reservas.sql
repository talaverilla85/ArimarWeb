-- Navidad: independent tables. No changes to the pata booking system.
CREATE TABLE public.navidad_settings (
 id boolean PRIMARY KEY DEFAULT true CHECK (id), enabled boolean NOT NULL DEFAULT false
);
INSERT INTO public.navidad_settings(id) VALUES(true);
CREATE TABLE public.navidad_products (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), category text NOT NULL CHECK(category IN ('entrantes','principales','salsas','guarniciones')),
 name text NOT NULL CHECK(length(name) BETWEEN 1 AND 120), description text NOT NULL DEFAULT '',
 unit text NOT NULL DEFAULT '', servings text NOT NULL DEFAULT '', allergens text NOT NULL DEFAULT '',
 price_cents integer CHECK(price_cents BETWEEN 1 AND 1000000), image text NOT NULL DEFAULT '', video text NOT NULL DEFAULT '',
 active boolean NOT NULL DEFAULT false, sort_order integer NOT NULL DEFAULT 0,
 CHECK(NOT active OR (price_cents IS NOT NULL AND length(trim(unit))>0 AND length(trim(allergens))>0))
);
CREATE TABLE public.navidad_days (
 pickup_date date PRIMARY KEY, open boolean NOT NULL DEFAULT false, slots text[] NOT NULL CHECK(cardinality(slots) BETWEEN 1 AND 48),
 slot_limit integer NOT NULL DEFAULT 10 CHECK(slot_limit BETWEEN 1 AND 200),
 cutoff timestamptz NOT NULL
);
CREATE TABLE public.navidad_stock (
 pickup_date date NOT NULL REFERENCES public.navidad_days(pickup_date),
 product_id uuid NOT NULL REFERENCES public.navidad_products(id), capacity integer NOT NULL CHECK(capacity BETWEEN 0 AND 10000),
 PRIMARY KEY(pickup_date, product_id)
);
CREATE TABLE public.navidad_orders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), request_key uuid UNIQUE NOT NULL, fingerprint text NOT NULL,
 reference text UNIQUE NOT NULL DEFAULT ('NAV-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))),
 pickup_date date NOT NULL REFERENCES public.navidad_days(pickup_date), slot text NOT NULL,
 name text NOT NULL, phone text NOT NULL, email text NOT NULL DEFAULT '', notes text NOT NULL DEFAULT '',
 status text NOT NULL DEFAULT 'PENDING' CHECK(status IN ('PENDING','CONFIRMED','READY','COLLECTED','CANCELLED')),
 payment text NOT NULL DEFAULT 'PENDING' CHECK(payment IN ('PENDING','CASH','CARD','TRANSFER','MONEI')),
 total_cents integer NOT NULL CHECK(total_cents>0), source text NOT NULL CHECK(source IN ('WEB','ADMIN')),
 client_key text NOT NULL DEFAULT '', created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT now()+interval '24 hours', updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.navidad_order_items (
 order_id uuid NOT NULL REFERENCES public.navidad_orders(id), product_id uuid NOT NULL REFERENCES public.navidad_products(id),
 name text NOT NULL, unit text NOT NULL, quantity integer NOT NULL CHECK(quantity BETWEEN 1 AND 100),
 price_cents integer NOT NULL CHECK(price_cents>0), PRIMARY KEY(order_id, product_id)
);
CREATE INDEX navidad_orders_date ON public.navidad_orders(pickup_date,status);
CREATE INDEX navidad_orders_client ON public.navidad_orders(client_key,created_at);
CREATE INDEX navidad_orders_phone ON public.navidad_orders(phone,status);
CREATE VIEW public.navidad_live_orders AS
 SELECT * FROM public.navidad_orders WHERE status IN ('CONFIRMED','READY','COLLECTED') OR (status='PENDING' AND expires_at>now());

-- Serialize all inventory mutations and checkout against one campaign lock.
CREATE FUNCTION public.navidad_book(p_key uuid,p_fingerprint text,p_date date,p_slot text,p_name text,p_phone text,p_email text,p_notes text,p_items jsonb,p_client text,p_admin boolean DEFAULT false)
 RETURNS jsonb LANGUAGE plpgsql SET search_path=public,pg_temp AS $$
DECLARE
 d navidad_days%ROWTYPE; o navidad_orders%ROWTYPE; line record; prod navidad_products%ROWTYPE; cap integer; used integer; total integer:=0;
BEGIN
 PERFORM pg_advisory_xact_lock(20261207);
 SELECT * INTO o FROM navidad_orders WHERE request_key=p_key;
 IF FOUND THEN
  IF o.fingerprint<>p_fingerprint THEN RAISE EXCEPTION 'NAV_IDEMPOTENCY'; END IF;
  RETURN jsonb_build_object('reference',o.reference,'totalCents',o.total_cents,'expiresAt',o.expires_at,'status',o.status,'existing',true);
 END IF;
 IF NOT p_admin AND NOT (SELECT enabled FROM navidad_settings WHERE id=true) THEN RAISE EXCEPTION 'NAV_CLOSED'; END IF;
 SELECT * INTO d FROM navidad_days WHERE pickup_date=p_date;
 IF NOT FOUND OR NOT d.open OR (NOT p_admin AND (d.cutoff<=now() OR p_date<(now() AT TIME ZONE 'Atlantic/Canary')::date)) THEN RAISE EXCEPTION 'NAV_DATE'; END IF;
 IF NOT p_slot=ANY(d.slots) OR (NOT p_admin AND (p_date+p_slot::time)<=now() AT TIME ZONE 'Atlantic/Canary') THEN RAISE EXCEPTION 'NAV_SLOT'; END IF;
 IF (SELECT count(*) FROM navidad_live_orders WHERE pickup_date=p_date AND slot=p_slot)>=d.slot_limit THEN RAISE EXCEPTION 'NAV_SLOT'; END IF;
 IF NOT p_admin AND ((SELECT count(*) FROM navidad_orders WHERE client_key=p_client AND created_at>now()-interval '1 hour' AND source='WEB')>=8
 OR (SELECT count(*) FROM navidad_live_orders WHERE phone=p_phone AND status='PENDING')>=3) THEN RAISE EXCEPTION 'NAV_LIMIT'; END IF;
 IF jsonb_typeof(p_items)<>'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 40 THEN RAISE EXCEPTION 'NAV_ITEMS'; END IF;
 FOR line IN SELECT * FROM jsonb_to_recordset(p_items) AS x(id uuid,qty integer,"priceCents" integer) LOOP
  IF line.qty NOT BETWEEN 1 AND 100 OR line.qty IS NULL THEN RAISE EXCEPTION 'NAV_ITEMS'; END IF;
  SELECT * INTO prod FROM navidad_products WHERE id=line.id;
  IF NOT FOUND OR NOT prod.active OR prod.price_cents IS NULL THEN RAISE EXCEPTION 'NAV_PRODUCT'; END IF;
  IF prod.price_cents IS DISTINCT FROM line."priceCents" THEN RAISE EXCEPTION 'NAV_PRICE'; END IF;
  SELECT capacity INTO cap FROM navidad_stock WHERE pickup_date=p_date AND product_id=line.id;
  IF NOT FOUND THEN RAISE EXCEPTION 'NAV_STOCK'; END IF;
  SELECT coalesce(sum(i.quantity),0)::integer INTO used FROM navidad_order_items i JOIN navidad_live_orders a ON a.id=i.order_id WHERE a.pickup_date=p_date AND i.product_id=line.id;
  IF cap-used<line.qty THEN RAISE EXCEPTION 'NAV_STOCK'; END IF;
  total:=total+prod.price_cents*line.qty;
  IF total>10000000 THEN RAISE EXCEPTION 'NAV_ITEMS'; END IF;
 END LOOP;
 IF (SELECT count(DISTINCT x.id) FROM jsonb_to_recordset(p_items) AS x(id uuid))<>jsonb_array_length(p_items) THEN RAISE EXCEPTION 'NAV_ITEMS'; END IF;
 INSERT INTO navidad_orders(request_key,fingerprint,pickup_date,slot,name,phone,email,notes,status,total_cents,source,client_key,expires_at)
 VALUES(p_key,p_fingerprint,p_date,p_slot,p_name,p_phone,p_email,p_notes,CASE WHEN p_admin THEN 'CONFIRMED' ELSE 'PENDING' END,total,CASE WHEN p_admin THEN 'ADMIN' ELSE 'WEB' END,p_client,least(now()+interval '24 hours',(p_date+p_slot::time) AT TIME ZONE 'Atlantic/Canary')) RETURNING * INTO o;
 INSERT INTO navidad_order_items(order_id,product_id,name,unit,quantity,price_cents)
 SELECT o.id,p.id,p.name,p.unit,x.qty,p.price_cents FROM jsonb_to_recordset(p_items) AS x(id uuid,qty integer) JOIN navidad_products p ON p.id=x.id;
 RETURN jsonb_build_object('reference',o.reference,'totalCents',o.total_cents,'expiresAt',o.expires_at,'status',o.status,'existing',false);
END $$;

CREATE FUNCTION public.navidad_update_order(p_id uuid,p_status text,p_payment text) RETURNS void LANGUAGE plpgsql SET search_path=public,pg_temp AS $$
DECLARE o navidad_orders%ROWTYPE;
BEGIN
 PERFORM pg_advisory_xact_lock(20261207);
 SELECT * INTO o FROM navidad_orders WHERE id=p_id;
 IF NOT FOUND THEN RAISE EXCEPTION 'NAV_ORDER'; END IF;
 IF p_status<>o.status AND NOT (
 (o.status='PENDING' AND p_status='CANCELLED') OR
 (o.status='PENDING' AND o.expires_at>now() AND p_status='CONFIRMED') OR
 (o.status='CONFIRMED' AND p_status IN ('READY','CANCELLED')) OR
 (o.status='READY' AND p_status IN ('COLLECTED','CONFIRMED','CANCELLED'))
 ) THEN RAISE EXCEPTION 'NAV_STATUS'; END IF;
 UPDATE navidad_orders SET status=p_status,payment=p_payment,updated_at=now() WHERE id=p_id;
END $$;

-- Drafts only: no approved prices, photos, allergens, capacity or dates assumed.
INSERT INTO public.navidad_products(category,name,sort_order) VALUES
 ('entrantes','Paté de mejillones',10),('entrantes','Paté al Pedro Ximénez',20),
 ('entrantes','Paté de chorizo de Teror y miel',30),('entrantes','Paté de jamón serrano y queso crema',40),
 ('entrantes','Babaganoush de berenjena',50),('entrantes','Paté de sardinas y tomate seco',60),
 ('entrantes','Croquetas',70),('entrantes','Ensaladilla especial',80),
 ('principales','Carrilleras',10),('principales','Bondiola',20),('principales','Costillas',30),('principales','Codillo',40),
 ('principales','Vena asada',50),('principales','Solomillo de cerdo',60),('principales','Lomo relleno',70),('principales','Bacalao',80),('principales','Porchetta',90),
 ('salsas','Salsa Pedro Ximénez',10),('salsas','Compota de manzana',20);
