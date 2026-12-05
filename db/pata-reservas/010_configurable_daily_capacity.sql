-- Expand configurable daily capacity, without updating any existing date or order.
-- The column DEFAULT 3 and the per-order maximum of 3 remain unchanged.
BEGIN;
ALTER TABLE public.pata_availability_days ADD CONSTRAINT pata_availability_days_capacity_max10_check CHECK (capacity >= 0 AND capacity <= 10);
ALTER TABLE public.pata_availability_days DROP CONSTRAINT pata_availability_days_capacity_check;
ALTER TABLE public.pata_availability_days RENAME CONSTRAINT pata_availability_days_capacity_max10_check TO pata_availability_days_capacity_check;
CREATE OR REPLACE FUNCTION public.pata_configure_day(p_date date, p_capacity integer, p_blocked boolean, p_note text)
RETURNS void LANGUAGE plpgsql AS $function$
DECLARE v_taken integer;
BEGIN
 IF p_date IS NULL OR p_capacity NOT BETWEEN 0 AND 10
 OR length(coalesce(p_note,''))>250 THEN RAISE EXCEPTION 'PATA_INVALID_INPUT'; END IF;
 INSERT INTO pata_availability_days(pickup_date) VALUES(p_date)
 ON CONFLICT(pickup_date) DO NOTHING;
 PERFORM 1 FROM pata_availability_days WHERE pickup_date=p_date FOR UPDATE;
 SELECT coalesce(sum(quantity),0)::integer INTO v_taken FROM pata_orders
 WHERE pickup_date=p_date AND
 (status IN('PAYMENT_PENDING','PAID','MANUAL_CONFIRMED','REFUND_REQUIRED')
 OR(status='HELD' AND hold_expires_at>now()));
 IF p_capacity<v_taken THEN RAISE EXCEPTION 'PATA_CAPACITY_BELOW_BOOKED'; END IF;
 UPDATE pata_availability_days SET capacity=p_capacity,blocked=p_blocked,
 note=nullif(trim(coalesce(p_note,'')),''),updated_at=now()
 WHERE pickup_date=p_date;
END $function$;
COMMIT;
