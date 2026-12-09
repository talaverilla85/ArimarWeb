ALTER TABLE navidad_counter_orders DROP CONSTRAINT navidad_counter_orders_check
-- statement
ALTER TABLE navidad_counter_orders ADD CONSTRAINT navidad_counter_deposit_positive CHECK(deposit_cents>0), ADD COLUMN revision integer NOT NULL DEFAULT 0, ADD COLUMN settlement_cents integer, ADD COLUMN settlement_method text CHECK(settlement_method IN ('CASH','CARD')), ADD COLUMN settled_at timestamptz, ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now()
-- statement
CREATE TABLE navidad_counter_history (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 order_id uuid NOT NULL REFERENCES navidad_counter_orders(id),
 revision integer NOT NULL,
 reason text NOT NULL,
 before_data jsonb NOT NULL,
 after_data jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(order_id,revision)
)
-- statement
CREATE OR REPLACE FUNCTION navidad_counter_admin_change(d jsonb) RETURNS jsonb
LANGUAGE plpgsql AS $$
DECLARE
 o navidad_counter_orders%ROWTYPE; old_item navidad_counter_items%ROWTYPE;
 p navidad_products%ROWTYPE; item jsonb; lines jsonb:='[]'; before_value jsonb; after_value jsonb;
 q numeric; kind text; product_name text; product_unit text; product_category text; price integer;
 amount integer:=0; line_amount integer; new_status text; op text:=d->>'action'; reason text:=trim(coalesce(d->>'reason',''));
BEGIN
 PERFORM pg_advisory_xact_lock(20261207);
 SELECT * INTO o FROM navidad_counter_orders WHERE id=(d->>'id')::uuid FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'NAV_ORDER'; END IF;
 IF o.revision IS DISTINCT FROM (d->>'revision')::integer THEN RAISE EXCEPTION 'NAV_IDEMPOTENCY'; END IF;
 IF o.status NOT IN ('CONFIRMED','READY') THEN RAISE EXCEPTION 'NAV_STATUS'; END IF;
 IF length(reason) NOT BETWEEN 1 AND 500 THEN RAISE EXCEPTION 'NAV_INPUT'; END IF;
 before_value:=to_jsonb(o)-'request_key'-'fingerprint'||jsonb_build_object('items',(SELECT coalesce(jsonb_agg(to_jsonb(i)),'[]') FROM navidad_counter_items i WHERE order_id=o.id));
 IF op='edit' THEN
  IF (d->>'date')::date<>o.pickup_date AND ((d->>'date')::date<(now() AT TIME ZONE 'Atlantic/Canary')::date OR (d->>'date')::date>DATE '2027-01-06') THEN RAISE EXCEPTION 'NAV_DATE'; END IF;
  IF jsonb_typeof(d->'items') IS DISTINCT FROM 'array' OR jsonb_array_length(d->'items') NOT BETWEEN 1 AND 40 THEN RAISE EXCEPTION 'NAV_ITEMS'; END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(d->'items') LOOP
   IF EXISTS(SELECT 1 FROM jsonb_array_elements(lines) x WHERE x->>'product_id'=item->>'id') THEN RAISE EXCEPTION 'NAV_ITEMS'; END IF;
   SELECT * INTO old_item FROM navidad_counter_items WHERE order_id=o.id AND product_id=(item->>'id')::uuid;
   IF FOUND THEN
    kind:=old_item.quantity_kind; product_name:=old_item.name; product_unit:=old_item.unit; product_category:=old_item.category; price:=old_item.price_cents;
   ELSE
    SELECT * INTO p FROM navidad_products WHERE id=(item->>'id')::uuid AND visible AND NOT archived AND booking_kind='cart' AND price_cents IS NOT NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'NAV_PRODUCT'; END IF;
    kind:=CASE WHEN p.category='guarniciones' AND lower(trim(p.unit))='1 kg' THEN 'KG' ELSE 'UNIT' END;
    product_name:=p.name;product_unit:=p.unit;product_category:=p.category;price:=p.price_cents;
   END IF;
   IF price IS DISTINCT FROM (item->>'priceCents')::integer THEN RAISE EXCEPTION 'NAV_PRICE'; END IF;
   q:=(item->>'qty')::numeric;
   IF q IS NULL OR q<=0 OR q>100 OR (kind='KG' AND mod(q,0.5)<>0) OR (kind='UNIT' AND mod(q,1)<>0) THEN RAISE EXCEPTION 'NAV_ITEMS'; END IF;
   line_amount:=round(q*price)::integer; amount:=amount+line_amount;
   lines:=lines||jsonb_build_array(jsonb_build_object('product_id',item->>'id','category',product_category,'name',product_name,'unit',product_unit,'quantity',q,'quantity_kind',kind,'price_cents',price,'line_cents',line_amount));
  END LOOP;
  IF amount IS DISTINCT FROM (d->>'totalCents')::integer THEN RAISE EXCEPTION 'NAV_PRICE'; END IF;
  UPDATE navidad_counter_orders SET pickup_date=(d->>'date')::date,slot=d->>'slot',name=d->>'name',phone=d->>'phone',notes=d->>'notes',total_cents=amount,status='CONFIRMED',revision=revision+1,updated_at=now() WHERE id=o.id RETURNING * INTO o;
  DELETE FROM navidad_counter_items WHERE order_id=o.id;
  INSERT INTO navidad_counter_items(order_id,product_id,category,name,unit,quantity,quantity_kind,price_cents,line_cents)
  SELECT o.id,x.product_id,x.category,x.name,x.unit,x.quantity,x.quantity_kind,x.price_cents,x.line_cents FROM jsonb_to_recordset(lines) x(product_id uuid,category text,name text,unit text,quantity numeric,quantity_kind text,price_cents integer,line_cents integer);
 ELSIF op='status' THEN
  new_status:=d->>'status';
  IF new_status NOT IN ('CONFIRMED','READY','COLLECTED','CANCELLED') OR new_status=o.status THEN RAISE EXCEPTION 'NAV_STATUS'; END IF;
  IF new_status='COLLECTED' THEN
   IF o.status<>'READY' OR (d->>'settlementCents')::integer IS DISTINCT FROM o.balance_cents OR d->>'settlementMethod' NOT IN ('CASH','CARD') OR d->>'settlementMethod' IS NULL THEN RAISE EXCEPTION 'NAV_STATUS'; END IF;
   UPDATE navidad_counter_orders SET status=new_status,settlement_cents=balance_cents,settlement_method=d->>'settlementMethod',settled_at=now(),revision=revision+1,updated_at=now() WHERE id=o.id RETURNING * INTO o;
  ELSE
   UPDATE navidad_counter_orders SET status=new_status,revision=revision+1,updated_at=now() WHERE id=o.id RETURNING * INTO o;
  END IF;
 ELSE RAISE EXCEPTION 'NAV_INPUT'; END IF;
 after_value:=to_jsonb(o)-'request_key'-'fingerprint'||jsonb_build_object('items',(SELECT coalesce(jsonb_agg(to_jsonb(i)),'[]') FROM navidad_counter_items i WHERE order_id=o.id));
 INSERT INTO navidad_counter_history(order_id,revision,reason,before_data,after_data) VALUES(o.id,o.revision,reason,before_value,after_value);
 RETURN after_value;
END $$