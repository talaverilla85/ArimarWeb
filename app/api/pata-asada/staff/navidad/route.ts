import {createHash} from 'node:crypto'
import {staffAuthenticated} from '@/lib/pataReservasStaff'
import {validOrigin} from '@/lib/pataReservasAdmin'
import {body,catalog,db,fail,json,str,integer,date} from '@/lib/navidadDb'
export const dynamic='force-dynamic'
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i
const slots=['13:00','13:30','14:00','14:30','15:00','15:30','16:00']
export async function GET(req:Request){
 if(!staffAuthenticated(req))return json({error:'Inicia sesión en mostrador'},401)
 try{const data=await catalog();return json({...data,products:data.products.filter(p=>p.booking_kind!=='pata')})}catch(e){return fail(e)}
}
export async function POST(req:Request){
 if(!staffAuthenticated(req))return json({error:'Inicia sesión en mostrador'},401)
 if(!validOrigin(req))return json({error:'Origen no autorizado'},403)
 try{
  const d=await body(req)
  const key=str(d.key,36,true),pickup=date(d.date),slot=str(d.slot,5,true)
  const name=str(d.name,120,true),phone=str(d.phone,30,true),operator=str(d.operator,60,true),notes=str(d.notes,500)
  const paymentMethod=str(d.paymentMethod,10,true)
  if(!uuid.test(key)||!slots.includes(slot)||name.length<2||operator.length<2||!/^[+0-9 ()-]{7,30}$/.test(phone)||phone.replace(/\D/g,'').length<7||!['CASH','CARD'].includes(paymentMethod)||d.received!==true)throw Error('NAV_INPUT')
  if(!Array.isArray(d.items)||d.items.length<1||d.items.length>40)throw Error('NAV_ITEMS')
  const items=d.items.map(i=>{
   if(!i||typeof i!=='object'||!uuid.test(i.id)||typeof i.qty!=='number'||!Number.isFinite(i.qty)||i.qty<=0||i.qty>100||i.qty*2%1!==0)throw Error('NAV_ITEMS')
   return {id:i.id as string,qty:i.qty as number,priceCents:integer(i.priceCents,1,1000000)}
  }).sort((a,b)=>a.id.localeCompare(b.id))
  const totalCents=integer(d.totalCents,1,100000000),depositCents=integer(d.depositCents,1,100000000)
  if((d.pataQuantity??0)!==0||(d.pataCents??0)!==0)throw Error('NAV_PRODUCT')
  const payload={key,date:pickup,slot,name,phone,operator,notes,paymentMethod,paymentReceipt:'',totalCents,depositCents,pataQuantity:0,pataCents:0,items}
  const fingerprint=createHash('sha256').update(JSON.stringify(payload)).digest('hex')
  const rows=await db()`SELECT navidad_counter_reserve(${JSON.stringify(payload)}::jsonb,${fingerprint}) AS result`
  return json(rows[0].result,201)
 }catch(e){return fail(e)}
}
