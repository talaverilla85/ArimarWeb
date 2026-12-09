CREATE OR REPLACE FUNCTION navidad_counter_reserve(d jsonb, f text) RETURNS jsonb
LANGUAGE plpgsql AS $$
DECLARE
 o navidad_counter_orders%ROWTYPE;
 p navidad_products%ROWTYPE;
 item jsonb; q numeric; kind text;
 lines jsonb := '[]'::jsonb;
 amount integer := 0; line_amount integer; deposit integer;
 pata_quantity integer := coalesce((d->>'pataQuantity')::integer,0); pata_cents integer := 0;
 k uuid := (d->>'key')::uuid; pickup date := (d->>'date')::date;
 today date := (now() AT TIME ZONE 'Atlantic/Canary')::date;
 prefix text; next_number bigint; new_reference text;
BEGIN
 PERFORM pg_advisory_xact_lock(20261207);
 SELECT * INTO o FROM navidad_counter_orders WHERE request_key=k;
 IF FOUND THEN
  IF o.fingerprint<>f THEN RAISE EXCEPTION 'NAV_IDEMPOTENCY'; END IF;
 ELSE
  IF pickup<today+7 OR pickup>DATE '2027-01-06' THEN RAISE EXCEPTION 'NAV_DATE'; END IF;
  IF NOT EXISTS(SELECT 1 FROM navidad_settings WHERE id=true AND quote_enabled) THEN RAISE EXCEPTION 'NAV_CLOSED'; END IF;
  IF jsonb_typeof(d->'items') IS DISTINCT FROM 'array' OR jsonb_array_length(d->'items') NOT BETWEEN 1 AND 40 THEN RAISE EXCEPTION 'NAV_ITEMS'; END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(d->'items') LOOP
   SELECT * INTO p FROM navidad_products WHERE id=(item->>'id')::uuid AND visible AND NOT archived AND booking_kind='cart' AND price_cents IS NOT NULL;
   IF NOT FOUND THEN RAISE EXCEPTION 'NAV_PRODUCT'; END IF;
   IF p.price_cents<>(item->>'priceCents')::integer THEN RAISE EXCEPTION 'NAV_PRICE'; END IF;
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(lines) x WHERE x->>'product_id'=p.id::text) THEN RAISE EXCEPTION 'NAV_ITEMS'; END IF;
   q:=(item->>'qty')::numeric;
   kind:=CASE WHEN p.category='guarniciones' AND lower(trim(p.unit))='1 kg' THEN 'KG' ELSE 'UNIT' END;
   IF q<=0 OR q>100 OR (kind='KG' AND mod(q,0.5)<>0) OR (kind='UNIT' AND mod(q,1)<>0) THEN RAISE EXCEPTION 'NAV_ITEMS'; END IF;
   line_amount:=round(q*p.price_cents)::integer; amount:=amount+line_amount;
   lines:=lines||jsonb_build_array(jsonb_build_object('product_id',p.id,'category',p.category,'name',p.name,'unit',p.unit,'quantity',q,'quantity_kind',kind,'price_cents',p.price_cents,'line_cents',line_amount));
  END LOOP;
  IF pata_quantity<>0 OR coalesce((d->>'pataCents')::integer,0)<>0 THEN RAISE EXCEPTION 'NAV_PRODUCT'; END IF;
  deposit:=(amount+1)/2;
  IF amount IS DISTINCT FROM (d->>'totalCents')::integer OR deposit IS DISTINCT FROM (d->>'depositCents')::integer THEN RAISE EXCEPTION 'NAV_PRICE'; END IF;
  prefix:='NAV-'||to_char(today,'DDMMYY')||'-';
  SELECT coalesce(max(substring(reference from length(prefix)+1)::bigint),0)+1
  INTO next_number FROM navidad_counter_orders
  WHERE reference ~ ('^'||prefix||'[0-9]{3,9}$');
  new_reference:=prefix||lpad(next_number::text,greatest(3,length(next_number::text)),'0');
  INSERT INTO navidad_counter_orders(request_key,fingerprint,reference,pickup_date,slot,name,phone,operator,notes,total_cents,deposit_cents,payment_method,payment_receipt,pata_quote_quantity,pata_quote_cents)
  VALUES(k,f,new_reference,pickup,d->>'slot',d->>'name',d->>'phone',d->>'operator',d->>'notes',amount,deposit,d->>'paymentMethod','',0,0) RETURNING * INTO o;
  INSERT INTO navidad_counter_items(order_id,product_id,category,name,unit,quantity,quantity_kind,price_cents,line_cents)
  SELECT o.id,x.product_id,x.category,x.name,x.unit,x.quantity,x.quantity_kind,x.price_cents,x.line_cents FROM jsonb_to_recordset(lines) x(product_id uuid,category text,name text,unit text,quantity numeric,quantity_kind text,price_cents integer,line_cents integer);
 END IF;
 RETURN (to_jsonb(o)-'fingerprint'-'request_key')||jsonb_build_object('items',(SELECT jsonb_agg(to_jsonb(i)-'order_id' ORDER BY i.category,i.name) FROM navidad_counter_items i WHERE i.order_id=o.id));
END $$