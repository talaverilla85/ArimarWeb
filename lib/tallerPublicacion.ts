import {authenticated,validOrigin,db,json,body} from './navidadDb'
import {initial,type State} from './experiencias'
import {totals,christmasKey,started,type Workshop,type Register,type RealSummary} from './tallerNavidad'
type RecordData=Register&{workshop?:Workshop}
export function summary(id:string,s:RecordData):RealSummary{
 const w=s.workshop,{confirmed,waiting}=totals(s)
 return {id,title:w?.title??'Dulces navideños en familia',date:w?.date??'2026-12-17',time:w?.time??'18:00',capacity:s.capacity,confirmed,
 requests:s.entries.filter(e=>e.status==='request'&&!waiting.has(e.id)).length,waiting:waiting.size,closed:s.paused||started(w,Date.now())}
}
export function snapshot(state:State,id:string){
 const c=state.sessions.find(x=>x.id===id)
 const e=state.experiences.find(x=>x.id===c?.experienceId)
 if(!c||!e?.active||!['open','draft'].includes(c.status)||!/^[-a-zA-Z0-9]{1,80}$/.test(id))return
 if(id==='du-1'||(c.date==='2026-12-17'&&c.time==='18:00'&&(e.id==='dulces'||e.title.trim().toLowerCase()==='dulces navideños en familia')))return
 const workshop:Workshop={title:e.title,description:e.description,menu:e.menu,image:e.image,duration:e.duration,date:c.date,time:c.time,price:c.price,familyExtra:c.familyExtra}
 if(started(workshop,Date.now()))return
 return {workshop,capacity:c.capacity,entries:[],hits:[],paused:false}
}
export async function publish(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión en administración.'},401)
 const write=req.method==='POST'
 if(write&&!validOrigin(req))return json({error:'Origen no autorizado.'},403)
 try{
  const sql=db()
  if(write){
   const d=await body(req)
   if(d.confirm!==true||typeof d.id!=='string')return json({error:'Confirma la apertura.'},400)
   const [source]=await sql`SELECT revision,data FROM experiencias_demo WHERE id=true`
   const record=snapshot((source?.data??initial) as State,d.id)
   if(!record||Number(source?.revision??0)!==d.revision)return json({error:'Actualiza la agenda y revisa la fecha y el estado del taller.'},409)
   if(/demostraci[oó]n|de muestra|no convocatoria real|\bdemo\b/i.test([record.workshop.title,record.workshop.description,...record.workshop.menu].join(' ')))return json({error:'La ficha contiene texto de muestra. Edítala en Talleres antes de abrir inscripciones.'},400)
   const id='curso-'+d.id
   const saved=await sql`INSERT INTO experiencias_reales(event_key,data) VALUES(${id},${JSON.stringify(record)}::jsonb) ON CONFLICT(event_key) DO NOTHING RETURNING event_key`
   return json({id,created:saved.length===1})
  }
  const rows=await sql`SELECT event_key,data FROM experiencias_reales WHERE event_key=${christmasKey} OR event_key LIKE 'curso-%'`
  const list=rows.map(r=>summary(r.event_key,r.data as RecordData)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
  return json({list})
 }catch{return json({error:'No se pudo acceder al registro. Inténtalo de nuevo.'},503)}
}
