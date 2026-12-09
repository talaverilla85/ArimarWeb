import 'server-only'
import {isNavidadCampaignOpen} from './navidadSeason'
import {neon} from '@neondatabase/serverless'
import {createHash,createHmac,timingSafeEqual} from 'node:crypto'
import {NextResponse} from 'next/server'
import {passwordCorrect,adminConfigured,validOrigin} from '@/lib/pataReservasAdmin'
import {categories, type Catalog,type AdminData,type Product,type Day,type Order,type Stock,type Item} from './navidadTypes'
export {passwordCorrect,adminConfigured,validOrigin}
const cookie='navidad_admin', ttl=8*60*60*1000
const hash=(v:string)=>createHash('sha256').update(v).digest('hex')
const sign=(v:string)=>createHmac('sha256',process.env.PATA_ADMIN_SESSION_SECRET||'').update('navidad:'+v).digest('hex')
export function authenticated(req:Request){
 if(!adminConfigured())return false
 const value=req.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1)
 if(!value)return false
 const [payload,sig,...extra]=value.split('.')
 if(!payload||!/^[a-f0-9]{64}$/.test(sig||'')||extra.length)return false
 const expires=Number(payload)
 return Number.isSafeInteger(expires)&&expires>Date.now()&&expires<=Date.now()+ttl&&timingSafeEqual(Buffer.from(sig,'hex'),Buffer.from(sign(payload),'hex'))
}
export function session(res:NextResponse,on:boolean){
 const payload=String(Date.now()+ttl)
 res.cookies.set(cookie,on?payload+'.'+sign(payload):'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/api/navidad/admin',maxAge:on?ttl/1000:0})
 return res
}
export function db(){
 if(!process.env.PATA_DATABASE_URL)throw Error('NAV_UNAVAILABLE')
 return neon(process.env.PATA_DATABASE_URL)
}
export function json(data:unknown,status=200){return NextResponse.json(data,{status,headers:{'Cache-Control':'no-store, private'}})}
export async function body(req:Request):Promise<Record<string,unknown>>{
 const raw=await req.text()
 if(raw.length>32000)throw Error('NAV_INPUT')
 const data:unknown=JSON.parse(raw)
 if(!data||typeof data!=='object'||Array.isArray(data))throw Error('NAV_INPUT')
 return data as Record<string,unknown>
}
export function str(v:unknown,max:number,required=false){
 if(typeof v!=='string' || v.trim().length>max || (required&&!v.trim()))throw Error('NAV_INPUT')
 return v.trim()
}
export function integer(v:unknown,min:number,max:number){
 if(typeof v!=='number'||!Number.isInteger(v)||v<min||v>max)throw Error('NAV_INPUT')
 return v
}
export function boolean(v:unknown){if(typeof v!=='boolean')throw Error('NAV_INPUT');return v}
export function date(v:unknown){
 const s=str(v,10,true);if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||Number.isNaN(Date.parse(s+'T12:00:00Z'))||new Date(s+'T12:00:00Z').toISOString().slice(0,10)!==s)throw Error('NAV_INPUT')
 return s
}
const uuid=(v:unknown)=>{const s=str(v,36,true);if(!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(s))throw Error('NAV_INPUT');return s}
const time=(v:unknown)=>{const s=str(v,5,true);if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(s))throw Error('NAV_INPUT');return s}
const media=(v:unknown)=>{const s=str(v,500);if(s&&!/^\/images\/[a-zA-Z0-9_./-]+$/.test(s)&&!/^https:\/\/[^\s]+$/i.test(s))throw Error('NAV_INPUT');return s}
const err:Record<string,string>={NAV_INPUT:'Revisa los datos introducidos (precio, alérgenos, formato y cupos).',NAV_CLOSED:'Las reservas todavía no están abiertas.',NAV_DATE:'Esta fecha ya no admite encargos.',NAV_SLOT:'La hora seleccionada ya no está disponible.',NAV_LIMIT:'Hay demasiadas solicitudes recientes. Contacta con AriMar.',NAV_ITEMS:'Revisa las cantidades del pedido.',NAV_PRODUCT:'Algún producto ya no está disponible.',NAV_PRICE:'Ha cambiado un precio. Actualiza el catálogo antes de continuar.',NAV_STOCK:'No hay suficientes unidades. Actualiza las cantidades.',NAV_IDEMPOTENCY:'La solicitud ha cambiado. Vuelve a intentarlo.',NAV_ORDER:'No se encuentra el pedido.',NAV_STATUS:'No se puede realizar ese cambio de estado.',NAV_UNAVAILABLE:'Servicio no disponible temporalmente.'}
export function fail(e:unknown){
 const message=e instanceof Error?e.message:String(e)
 const found=Object.keys(err).find(k=>message.includes(k))
 if(found)return json({error:err[found]},found==='NAV_UNAVAILABLE'?503:found==='NAV_INPUT'?400:409)
 if(e instanceof SyntaxError)return json({error:err.NAV_INPUT},400)
 console.error('Navidad request failed',e instanceof Error?e.name:'unknown')
 return json({error:'No se ha podido completar la operación. Inténtalo de nuevo.'},503)
}
export async function catalog():Promise<Catalog>{
 if(!isNavidadCampaignOpen())return {enabled:false,days:[],products:[],slots:[]}
 const sql=db()
 const set=await sql`SELECT quote_enabled FROM navidad_settings WHERE id=true`
 if(!set[0]?.quote_enabled)return {enabled:false,days:[],products:[],slots:[]}
 const [days,products]=await Promise.all([
  sql`SELECT pickup_date::text AS date,open,quote_visible,slots,slot_limit,to_char(cutoff AT TIME ZONE 'Atlantic/Canary','YYYY-MM-DD"T"HH24:MI') AS cutoff FROM navidad_days WHERE quote_visible AND pickup_date >= (now() AT TIME ZONE 'Atlantic/Canary')::date ORDER BY pickup_date`,
  sql`SELECT id,category,name,description,unit,servings,allergens,price_cents,image,video,active,visible,portions_min,portions_max,booking_kind,archived,sort_order FROM navidad_products WHERE visible AND NOT archived AND price_cents IS NOT NULL ORDER BY category,sort_order,name`
 ])
 return {enabled:true,days:days as Day[],products:products as Product[],slots:[]}
}
export async function adminData():Promise<AdminData>{
 const sql=db()
 const [settings,products,days,stock,orders]=await Promise.all([
 sql`SELECT quote_enabled AS enabled FROM navidad_settings WHERE id=true`,
 sql`SELECT * FROM navidad_products WHERE NOT archived ORDER BY category,sort_order,name`,
 sql`SELECT pickup_date::text AS date,open,quote_visible,slots,slot_limit,to_char(cutoff AT TIME ZONE 'Atlantic/Canary','YYYY-MM-DD"T"HH24:MI') AS cutoff FROM navidad_days ORDER BY pickup_date`,
 sql`SELECT s.pickup_date::text AS date,s.product_id,s.capacity,coalesce((SELECT sum(i.quantity) FROM navidad_order_items i JOIN navidad_live_orders o ON o.id=i.order_id WHERE o.pickup_date=s.pickup_date AND i.product_id=s.product_id),0)::int AS used FROM navidad_stock s ORDER BY pickup_date`,
 sql`SELECT o.id,o.reference,o.pickup_date::text AS date,o.slot,o.name,o.phone,o.email,o.notes,o.status,o.payment,o.total_cents,o.source,o.created_at::text,o.expires_at::text,
 (o.status='PENDING' AND o.expires_at<=now()) AS expired,coalesce((SELECT jsonb_agg(jsonb_build_object('product_id',i.product_id,'name',i.name,'unit',i.unit,'quantity',i.quantity,'price_cents',i.price_cents) ORDER BY i.name) FROM navidad_order_items i WHERE i.order_id=o.id),'[]'::jsonb) AS items
 FROM navidad_orders o ORDER BY pickup_date DESC,slot,created_at DESC LIMIT 2000`
 ])
 return {enabled:!!settings[0]?.enabled,products:products as Product[],days:days as Day[],stock:stock as Stock[],orders:orders as Order[]}
}
export async function saveAdmin(data:Record<string,unknown>){
 const sql=db()
 const locked=sql`SELECT pg_advisory_xact_lock(20261207)`
 switch(data.action){
 case 'settings':{
  const enabled=boolean(data.enabled)
  if(enabled){
   const rows=await sql`SELECT 1 FROM navidad_products WHERE visible AND NOT archived AND price_cents IS NOT NULL LIMIT 1`
   if(!rows.length)throw Error('NAV_INPUT')
  }
  await sql.transaction([locked,sql`UPDATE navidad_settings SET quote_enabled=${enabled},enabled=false WHERE id=true`]);break
 }
 case 'product':{
  const id=data.id?uuid(data.id):null
  const category=str(data.category,30,true)
  if(!categories.some(c=>c.id===category))throw Error('NAV_INPUT')
  const name=str(data.name,120,true),description=str(data.description,1000),unit=str(data.unit,120),servings=str(data.servings,120),allergens=str(data.allergens,800)
  const price=data.price_cents===null?null:integer(data.price_cents,1,1000000),image=media(data.image),video=media(data.video),active=boolean(data.active),visible=boolean(data.visible),sort=integer(data.sort_order,0,10000)
  const minPortions=data.portions_min===null?null:integer(data.portions_min,1,1000),maxPortions=data.portions_max===null?null:integer(data.portions_max,1,1000)
  if((minPortions===null)!==(maxPortions===null)||(minPortions!==null&&maxPortions!==null&&minPortions>maxPortions))throw Error('NAV_INPUT')
  if((active&&(!price||!unit||!allergens))||(visible&&(!price||!unit)))throw Error('NAV_INPUT')
  if(id)await sql.transaction([locked,sql`UPDATE navidad_products SET category=${category},name=${name},description=${description},unit=${unit},servings=${servings},allergens=${allergens},price_cents=${price},image=${image},video=${video},active=${active},visible=${visible},portions_min=${minPortions},portions_max=${maxPortions},sort_order=${sort} WHERE id=${id}::uuid AND NOT archived`])
  else await sql.transaction([locked,sql`INSERT INTO navidad_products(category,name,description,unit,servings,allergens,price_cents,image,video,active,visible,portions_min,portions_max,sort_order) VALUES(${category},${name},${description},${unit},${servings},${allergens},${price},${image},${video},${active},${visible},${minPortions},${maxPortions},${sort})`])
  break
 }
 case 'day':{
  const day=date(data.date),open=boolean(data.open),quoteVisible=boolean(data.quote_visible),limit=integer(data.slot_limit,1,200)
  if(!Array.isArray(data.slots)||data.slots.length<1||data.slots.length>48)throw Error('NAV_INPUT')
  const slots=[...new Set(data.slots.map(time))].sort()
  const cutoff=str(data.cutoff,16,true)
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(cutoff))throw Error('NAV_INPUT')
  date(cutoff.slice(0,10));time(cutoff.slice(11))
  if(cutoff.slice(0,10)>day)throw Error('NAV_INPUT')
  await sql.transaction([locked,sql`INSERT INTO navidad_days(pickup_date,open,quote_visible,slots,slot_limit,cutoff) VALUES(${day}::date,${open},${quoteVisible},${slots}::text[],${limit},${cutoff}::timestamp AT TIME ZONE 'Atlantic/Canary') ON CONFLICT(pickup_date) DO UPDATE SET open=excluded.open,quote_visible=excluded.quote_visible,slots=excluded.slots,slot_limit=excluded.slot_limit,cutoff=excluded.cutoff`]);break
 }
 case 'stock':{
  const day=date(data.date),product=uuid(data.product_id),capacity=integer(data.capacity,0,10000)
  await sql.transaction([locked,sql`INSERT INTO navidad_stock(pickup_date,product_id,capacity) VALUES(${day}::date,${product}::uuid,${capacity}) ON CONFLICT(pickup_date,product_id) DO UPDATE SET capacity=excluded.capacity`]);break
 }
 case 'order':{
  const id=uuid(data.id),status=str(data.status,20,true),payment=str(data.payment,20,true)
  if(!['PENDING','CONFIRMED','READY','COLLECTED','CANCELLED'].includes(status)||!['PENDING','CASH','CARD','TRANSFER','MONEI'].includes(payment))throw Error('NAV_INPUT')
  await sql`SELECT navidad_update_order(${id}::uuid,${status},${payment})`;break
 }
 default:throw Error('NAV_INPUT')
 }
}
export async function book(req:Request,data:Record<string,unknown>,admin=false){
 const key=uuid(data.key),day=date(data.date),slot=time(data.slot),name=str(data.name,120,true),phone=str(data.phone,30,true).replace(/[\s()-]/g,'')
 if(!/^\+?\d{7,15}$/.test(phone)||name.length<2)throw Error('NAV_INPUT')
 const email=str(data.email,160),notes=str(data.notes,500)
 if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('NAV_INPUT')
 if(!admin&&data.consent!==true)throw Error('NAV_INPUT')
 if(!Array.isArray(data.items)||data.items.length<1||data.items.length>40)throw Error('NAV_INPUT')
 const items:Item[]=data.items.map((i:Record<string,unknown>)=>({id:uuid(i?.id),qty:integer(i?.qty,1,100),priceCents:integer(i?.priceCents,1,1000000)})).sort((a,b)=>a.id.localeCompare(b.id))
 const fingerprint=hash(JSON.stringify({day,slot,name,phone,email,notes,items,admin}))
 const ip=req.headers.get('x-real-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]||'unknown'
 const client=createHmac('sha256',process.env.PATA_ADMIN_SESSION_SECRET||'navidad').update(ip).digest('hex')
 const rows=await db()`SELECT navidad_book(${key}::uuid,${fingerprint},${day}::date,${slot},${name},${phone},${email},${notes},${JSON.stringify(items)}::jsonb,${client},${admin}) AS result`
 return rows[0].result as {reference:string;totalCents:number;expiresAt:string;status:string;existing:boolean}
}
export async function notifyBooking(result:{reference:string;totalCents:number;existing:boolean},date:string,slot:string){
 if(result.existing)return
 const token=process.env.PATA_TELEGRAM_BOT_TOKEN,chat=process.env.PATA_TELEGRAM_CHAT_ID
 if(!token||!chat)return
 try{
  const r=await fetch('https://api.telegram.org/bot'+token+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:chat,text:'🎄 AriMar · Nueva solicitud de Navidad\n'+result.reference+'\nRecogida: '+date+' · '+slot+'\nTotal: '+(result.totalCents/100).toFixed(2)+' €\nRevisar en https://arimarfoodlab.es/admin/navidad',disable_web_page_preview:true}),signal:AbortSignal.timeout(3500)})
  if(!r.ok)console.error('Navidad Telegram status',r.status)
 }catch{console.error('Navidad Telegram failed')}
}
