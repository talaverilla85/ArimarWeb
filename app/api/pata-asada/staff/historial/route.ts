import {staffAuthenticated} from '@/lib/pataReservasStaff'
import {db,fail,json} from '@/lib/navidadDb'

export const dynamic='force-dynamic'

// Consulta privada, de solo lectura, del histórico de mostrador.
// Las patas asociadas a un menú no se muestran como otro pedido independiente.
export async function GET(req:Request){
 if(!staffAuthenticated(req))return json({error:'Inicia sesión en mostrador.'},401)
 try{
  const sql=db()
  const [menus,patas]=await Promise.all([
   sql`SELECT
    o.id::text AS id, 'MENU' AS tipo, o.reference,
    o.pickup_date::text AS date, o.slot, o.name, o.phone, o.operator,
    o.notes, o.status, o.source,
    o.total_cents, o.deposit_cents, o.balance_cents, o.payment_method,
    o.settlement_cents, o.settlement_method, o.revision,
    o.created_at::text AS created_at,
    coalesce(
     (SELECT jsonb_agg(
       jsonb_build_object(
        'product_id',i.product_id::text,'name',i.name,'unit',i.unit,
        'quantity',i.quantity,'quantity_kind',i.quantity_kind,
        'line_cents',i.line_cents
       ) ORDER BY i.category,i.name)
      FROM navidad_counter_items i WHERE i.order_id=o.id),
     '[]'::jsonb) AS items,
    p.reservation_reference AS pata_ref, p.pickup_date::text AS pata_date,
    p.quantity AS pata_qty,p.amount_cents AS pata_paid,p.status AS pata_status
   FROM navidad_counter_orders o
   LEFT JOIN LATERAL (
     SELECT reservation_reference,pickup_date,quantity,amount_cents,status
     FROM pata_orders
     WHERE request_key=o.request_key AND source='MANUAL'
     ORDER BY created_at DESC LIMIT 1
   ) p ON TRUE
   ORDER BY o.created_at DESC,o.id DESC LIMIT 1200`,
   sql`SELECT
    p.id::text AS id, 'PATA' AS tipo,p.reservation_reference AS reference,
    p.pickup_date::text AS date,NULL::text AS slot,
    p.customer_name AS name,p.customer_phone AS phone,
    p.staff_creator AS operator,p.notes,
    p.status,p.source,p.amount_cents AS total_cents,
    CASE WHEN p.status IN ('PAID','MANUAL_CONFIRMED') THEN p.amount_cents ELSE 0 END AS deposit_cents,
    0::int AS balance_cents,
    CASE WHEN p.source='WEB' THEN 'ONLINE' ELSE p.manual_payment_method END AS payment_method,
    NULL::int AS settlement_cents,NULL::text AS settlement_method,
    0::int AS revision,p.created_at::text AS created_at,
    '[]'::jsonb AS items,
    NULL::text AS pata_ref,NULL::text AS pata_date,
    NULL::int AS pata_qty,NULL::int AS pata_paid,NULL::text AS pata_status,
    p.quantity AS quantity
   FROM pata_orders p
   WHERE p.reservation_reference IS NOT NULL
    AND p.status IN ('PAID','MANUAL_CONFIRMED','CANCELED')
    AND NOT EXISTS (
      SELECT 1 FROM navidad_counter_orders o WHERE o.request_key=p.request_key
    )
   ORDER BY p.created_at DESC,p.id DESC LIMIT 1200`
  ])
  return json({orders:[...menus,...patas].sort((a,b)=>
   String(b.created_at).localeCompare(String(a.created_at)))})
 }catch(e){return fail(e)}
}
