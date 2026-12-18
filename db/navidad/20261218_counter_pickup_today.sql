DO $migration$
DECLARE
  target regprocedure := 'public.navidad_counter_reserve(jsonb,text)'::regprocedure;
  definition text := pg_get_functiondef(target);
BEGIN
  IF position('IF pickup<today+7 OR pickup>DATE ''2027-01-06''' IN definition)>0 THEN
    EXECUTE replace(definition,'IF pickup<today+7 OR pickup>DATE ''2027-01-06''','IF pickup<today OR pickup>DATE ''2027-01-06''');
  ELSIF position('IF pickup<today OR pickup>DATE ''2027-01-06''' IN definition)=0 THEN
    RAISE EXCEPTION 'Unexpected counter date check';
  END IF;
END
$migration$;
