import {after} from 'next/server'
import {notify} from './experienciasTelegram'
import {randomUUID,createHmac} from 'node:crypto'
import {authenticated,validOrigin,db,json,body} from './navidadDb'
import {totals,persons,started,phase,christmasKey,type Workshop,type Register,type Entry} from './tallerNavidad'
type Data=Register&{workshop?:Workshop,hits:{key:string,at:number}[]}
class Invalid extends Error{}
const rejectInput=(message:string):never=>{throw new Invalid(message)}
function number(v:unknown,min:number,max:number){
 if(typeof v!=='number'||!Number.isInteger(v)||v<min||v>max)return rejectInput('Revisa el número de asistentes y el aforo.')
 return v
}
const clean=(v:unknown)=>typeof v==='string'?v.trim():''
function modify(s:Data,d:Record<string,unknown>,admin:boolean,now:number,key:string){
 const {confirmed}=totals(s)
 const family=!s.workshop||s.workshop.familyExtra!==undefined
 if(admin&&d.action==='settings'){
  s.capacity=number(d.capacity,Math.max(confirmed,family?2:1),80)
  s.paused=d.paused===true
  return
 }
 if(admin&&d.action!=='add'){
  const e=s.entries.find(x=>x.id===d.id)
  if(!e||e.status==='cancelled')return rejectInput('Inscripción no disponible.')
  if(d.action==='cancel')e.status='cancelled'
  else if(d.action==='confirm'&&e.status==='request'){
   if(confirmed+persons(e)>s.capacity)return rejectInput('No hay plazas para todo el grupo.')
   e.status='confirmed'
  }else if(e.status==='confirmed'&&(d.action==='present'||d.action==='absent'))e.attendance=d.action
  else return rejectInput('Revisa la operación.')
  return
 }
 if(!admin){
  if(started(s.workshop,now)||s.paused)return rejectInput('Las inscripciones están cerradas.')
  if(d.action!=='request'||d.privacy!==true||d.website)return rejectInput('Revisa el formulario y la información de privacidad.')
  s.hits=s.hits.filter(h=>now-h.at<3600000)
  if(s.hits.filter(h=>h.key===key).length>=6||s.hits.length>=120)return rejectInput('Prueba más tarde o contacta con AriMar.')
 }
 const name=clean(d.name),email=clean(d.email),raw=clean(d.phone)
 const digits=raw.replace(/\D/g,'').replace(/^00/,'')
 const phone=digits.length===9&&!raw.startsWith('+')?'34'+digits:digits
 if(name.length<2||name.length>100||/[\x00-\x1f]/.test(name))return rejectInput('Indica el nombre del adulto responsable.')
 if((!admin||raw)&&(!/^\+?[0-9 ()-]{7,25}$/.test(raw)||phone.length<8||phone.length>15))return rejectInput('Revisa el número de móvil.')
 if((!admin||email)&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>150))return rejectInput('Revisa el correo electrónico.')
 const adults=number(d.adults,1,s.capacity),kids=number(d.kids,admin||!family?0:adults,family?s.capacity:0)
 if(adults+kids>s.capacity)return rejectInput('El grupo supera el aforo del taller.')
 if(admin&&confirmed+adults+kids>s.capacity)return rejectInput('Este grupo supera las plazas libres. Revisa el aforo.')
 if(phone&&s.entries.some(e=>e.phone===phone&&e.status!=='cancelled'))return rejectInput(admin?'Ya existe una inscripción para este móvil. Revisa las solicitudes.':'No se ha podido añadir otra solicitud. Si ya la enviaste o necesitas cambiarla, contacta con AriMar.')
 const entry:Entry={id:randomUUID(),name,phone,email,adults,kids,created:now,manual:admin,status:admin?'confirmed':'request'}
 s.entries.push(entry)
 if(!admin)s.hits.push({key,at:now})
 return entry
}
export async function register(req:Request,admin:boolean,event=christmasKey){
 if(admin&&!authenticated(req))return json({error:'Inicia sesión en administración.'},401)
 if(event!==christmasKey&&!/^curso-[a-zA-Z0-9-]{1,80}$/.test(event))return json({error:'Taller no encontrado.'},404)
 const write=req.method==='POST'
 if(write&&!validOrigin(req))return json({error:'Origen no autorizado.'},403)
 try{
  const d=write?await body(req):{}
  const sql=db()
  for(let n=0;n<5;n++){
   const [row]=await sql`SELECT revision,data FROM experiencias_reales WHERE event_key=${event}`
   if(!row||(!row.data.workshop&&event!==christmasKey))return json({error:'Taller no encontrado.'},404)
   const s=row.data as Data,now=Date.now()
   let added:Entry|undefined
   if(write){
    if(admin&&d.revision!==row.revision)return json({error:'Hay cambios recientes. Pulsa Actualizar y revisa la lista.'},409)
    const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||'shared'
    const key=createHmac('sha256',process.env.PATA_ADMIN_SESSION_SECRET!).update('taller:'+ip).digest('hex')
    added=modify(s,d,admin,now,key)
    const saved=await sql`UPDATE experiencias_reales SET revision=revision+1,data=${JSON.stringify(s)}::jsonb,updated_at=now() WHERE event_key=${event} AND revision=${row.revision} RETURNING revision`
    if(!saved.length)continue
    if(!admin&&added){
     const entry=added
     try{after(()=>notify(event,s,entry))}catch{console.warn('Aviso de inscripción no programado')}
    }
   }
   if(admin)return json({workshop:s.workshop,entries:s.entries,capacity:s.capacity,paused:s.paused,revision:row.revision+(write?1:0)})
   const {free,waiting}=totals(s)
   return json({...(s.workshop?{workshop:s.workshop}:{}),capacity:s.capacity,free,...(started(s.workshop,now)?{phase:phase(s.workshop,now)}:{}),closed:s.paused||started(s.workshop,now),waiting:added?waiting.has(added.id):undefined})
  }
  return json({error:'Vuelve a intentarlo en unos segundos.'},409)
 }catch(e){return e instanceof Invalid?json({error:e.message},400):json({error:'No se pudo completar la operación. Inténtalo de nuevo o contacta con AriMar.'},503)}
}
