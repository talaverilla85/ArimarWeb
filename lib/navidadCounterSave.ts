import {createHash} from 'node:crypto'
import {firstPickupDate,todayCanary} from '@/lib/pataReservasDates'
import {reservationsReady} from '@/lib/pataReservasDb'
import {notifyConfirmedPataBooking} from '@/lib/pataTelegram'
import {bookFromCounter} from '@/lib/pataReservasStaffDb'
import {operationalDay} from '@/lib/pataReservasDates'
import {isCounterPickupAllowed} from '@/lib/navidadSeason'
import {validOrigin} from '@/lib/pataReservasAdmin'
import {body,catalog,db,fail,json,str,integer,date} from '@/lib/navidadDb'

const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i
const slots=['13:00','13:30','14:00','14:30','15:00','15:30','16:00']
export async function counterCatalog(){

 try{const data=await catalog();return json({...data,products:data.products.filter(p=>p.booking_kind!=='pata')})}catch(e){return fail(e)}
}
export async function saveCounter(req:Request,admin:boolean){

 if(!validOrigin(req))return json({error:'Origen no autorizado'},403)
 try{
  const d=await body(req)
  const key=str(d.key,36,true),pickup=date(d.date),slot=str(d.slot,5,true)
  const name=str(d.name,120,true),phone=str(d.phone,30,true),operator=str(d.operator,60,true),notes=str(d.notes,500)
  const paymentMethod=str(d.paymentMethod,10,true)
  if(!uuid.test(key)||!slots.includes(slot)||name.length<2||operator.length<2||!/^[+0-9 ()-]{7,30}$/.test(phone)||phone.replace(/\D/g,'').length<7||!['CASH','CARD'].includes(paymentMethod)||d.received!==true)throw Error('NAV_INPUT')
  const qty=integer(d.pataQuantity??0,0,3)
  const pataDate=qty?date(d.pataDate??pickup):pickup
  if(!Array.isArray(d.items)||(!qty&&d.items.length<1)||d.items.length>40)throw Error('NAV_ITEMS')
  const items=d.items.map(i=>{
   if(!i||typeof i!=='object'||!uuid.test(i.id)||typeof i.qty!=='number'||!Number.isFinite(i.qty)||i.qty<=0||i.qty>100||i.qty*2%1!==0)throw Error('NAV_ITEMS')
   return {id:i.id as string,qty:i.qty as number,priceCents:integer(i.priceCents,1,1000000)}
  }).sort((a,b)=>a.id.localeCompare(b.id))
  const totalCents=integer(d.totalCents,items.length?1:0,100000000),depositCents=integer(d.depositCents,items.length?1:0,100000000)
  if((d.pataCents??0)!==qty*9000||qty&&(d.receivedCents!==depositCents+qty*9000||name.length>100))throw Error('NAV_PRICE')
  if(qty&&(!reservationsReady()||!isCounterPickupAllowed(pataDate)||pataDate<(admin?operationalDay():firstPickupDate())))return json({error:'La pata no está disponible para esa fecha. Revisa el calendario.'},409)
  if(!items.length){
   if(!qty||depositCents||totalCents||pickup!==pataDate)throw Error('NAV_INPUT')
   const order=await bookFromCounter({date:pataDate,quantity:qty,name,phone,operator,key,
    notes:(slot+' h · '+notes).slice(0,420),paymentMethod:paymentMethod==='CASH'?'CASH':'CARD',
    paymentDate:todayCanary(),paymentReceipt:'REFERENCIA FISCAL PENDIENTE',email:'',reviewConsent:false})
   await notifyConfirmedPataBooking(order.id).catch(()=>undefined)
   return json({reference:order.reference,pickup_date:pataDate,slot,name,phone,operator,notes,
    total_cents:0,deposit_cents:0,balance_cents:0,payment_method:paymentMethod,items:[],
    pata_ref:order.reference,pata_qty:qty,pata_paid:qty*9000,pata_date:pataDate},201)
  }
  const payload={key,date:pickup,slot,name,phone,operator,notes,paymentMethod,paymentReceipt:'',totalCents,depositCents,pataQuantity:0,pataCents:0,items}
  const fingerprint=createHash('sha256').update(JSON.stringify(qty?{...payload,...(pataDate!==pickup?{pataDate}:{}),pataQuantity:qty,pataCents:qty*9000}:payload)).digest('hex')
  if(qty){
   // La misma sentencia confirma ambas reservas o revierte las dos si falla el cupo.
   const combined=await db()`WITH menu AS MATERIALIZED (
    SELECT navidad_counter_reserve(${JSON.stringify(payload)}::jsonb,${fingerprint}) AS result
   )
   SELECT menu.result,b.order_id::text AS id,b.reservation_ref AS ref FROM menu
   CROSS JOIN LATERAL pata_staff_booking_paid_with_review_email(
    ${pataDate}::date,${qty}::integer,${name},${phone},left('Menú '||(menu.result->>'reference')||' · '||${slot}::text||' h · '||${notes}::text,420),
    ${operator},${key}::uuid,${paymentMethod},${todayCanary()}::date,'REFERENCIA FISCAL PENDIENTE',NULL::text,false
   ) b`
   const row=combined[0]
   if(!row?.ref)throw Error('NAV_UNAVAILABLE')
   await notifyConfirmedPataBooking(row.id).catch(()=>undefined)
   return json({...row.result,pata_ref:row.ref,pata_date:pataDate,pata_qty:qty,pata_paid:qty*9000},201)
  }
  const rows=await db()`SELECT navidad_counter_reserve(${JSON.stringify(payload)}::jsonb,${fingerprint}) AS result`
  return json(rows[0].result,201)
 }catch(e){
  if(e instanceof Error&&/PATA_CAPACITY_FULL|PATA_DATE_BLOCKED/.test(e.message))return json({error:'No queda cupo suficiente de pata. No se ha guardado este pedido. Revisa la disponibilidad.'},409)
  return fail(e)
 }
}
