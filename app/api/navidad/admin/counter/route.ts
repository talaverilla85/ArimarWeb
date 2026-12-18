import {authenticated,body,db,fail,json,str,integer,date,validOrigin} from '@/lib/navidadDb'
export const dynamic='force-dynamic'
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i
const slots=['13:00','13:30','14:00','14:30','15:00','15:30','16:00']
export async function GET(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión'},401)
 try{
 const rows=await db()`SELECT (to_jsonb(o)-'request_key'-'fingerprint')||jsonb_build_object('pata_ref',p.reservation_reference,'pata_qty',p.quantity,'pata_paid',p.amount_cents,'pata_status',p.status,'pata_date',p.pickup_date,'items',coalesce((SELECT jsonb_agg(to_jsonb(i)-'order_id' ORDER BY i.category,i.name) FROM navidad_counter_items i WHERE i.order_id=o.id),'[]'::jsonb),'history',coalesce((SELECT jsonb_agg(jsonb_build_object('revision',h.revision,'reason',h.reason,'created_at',h.created_at,'before_total',h.before_data->'total_cents','after_total',h.after_data->'total_cents','before_status',h.before_data->'status','after_status',h.after_data->'status') ORDER BY h.revision DESC) FROM navidad_counter_history h WHERE h.order_id=o.id),'[]'::jsonb)) AS value FROM navidad_counter_orders o LEFT JOIN pata_orders p ON p.request_key=o.request_key AND p.source='MANUAL' ORDER BY o.pickup_date,o.slot,o.created_at`
 return json({orders:rows.map(r=>r.value)})
 }catch(e){return fail(e)}
}
export async function POST(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión'},401)
 if(!validOrigin(req))return json({error:'Origen no autorizado'},403)
 try{
  const d=await body(req),id=str(d.id,36,true),revision=integer(d.revision,0,1000000),reason=str(d.reason,500,true)
  if(!uuid.test(id))throw Error('NAV_INPUT')
  let payload:Record<string,unknown>={id,revision,reason,action:d.action}
  if(d.action==='edit'){
   const pickup=date(d.date),slot=str(d.slot,5,true),name=str(d.name,120,true),phone=str(d.phone,30,true),notes=str(d.notes,500)
   if(!slots.includes(slot)||name.length<2||!/^[+0-9 ()-]{7,30}$/.test(phone)||phone.replace(/\D/g,'').length<7||!Array.isArray(d.items)||d.items.length<1||d.items.length>40)throw Error('NAV_INPUT')
   const items=d.items.map(i=>{if(!i||!uuid.test(i.id)||typeof i.qty!=='number'||!Number.isFinite(i.qty)||i.qty<=0||i.qty>100||i.qty*2%1!==0)throw Error('NAV_ITEMS');return {id:i.id,qty:i.qty,priceCents:integer(i.priceCents,1,1000000)}})
   payload={...payload,date:pickup,slot,name,phone,notes,items,totalCents:integer(d.totalCents,1,100000000)}
  }else if(d.action==='status'){
   const status=str(d.status,20,true)
   if(!['CONFIRMED','READY','COLLECTED','CANCELLED'].includes(status))throw Error('NAV_INPUT')
   payload={...payload,status}
   if(status==='COLLECTED'){if(d.confirmed!==true||!['CASH','CARD'].includes(String(d.settlementMethod)))throw Error('NAV_INPUT');payload={...payload,settlementCents:integer(d.settlementCents,-100000000,100000000),settlementMethod:d.settlementMethod}}
  }else throw Error('NAV_INPUT')
  const rows=await db()`SELECT navidad_counter_admin_change(${JSON.stringify(payload)}::jsonb) AS result`
  return json(rows[0].result)
 }catch(e){return fail(e)}
}
