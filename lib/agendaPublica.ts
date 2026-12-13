import {db} from '@/lib/navidadDb'
import {christmasKey,christmas,phase,totals,type Workshop,type Register} from '@/lib/tallerNavidad'
export async function agenda(){
 const rows=await db()`SELECT event_key,data FROM experiencias_reales WHERE event_key=${christmasKey} OR event_key LIKE 'curso-%'`
 const now=Date.now()
 return rows.flatMap(row=>{
  const id=String(row.event_key),legacy=id===christmasKey
  const data=row.data as Register&{workshop?:Workshop}
  const w=legacy?christmas:data.workshop
  if(!w||data.paused)return []
  const {free}=totals(data)
  return [{id,w,phase:phase(w,now),free,full:free<(w.familyExtra===undefined?1:2),
   href:legacy?'/taller-navidad':'/experiencias/'+encodeURIComponent(id),
   image:w.image.startsWith('/images/')?w.image:'/api/talleres/foto?id='+encodeURIComponent(id)}]
 }).sort((a,b)=>(a.w.date+a.w.time).localeCompare(b.w.date+b.w.time))
}

export async function nextWorkshop(){
 const upcoming=(await agenda()).filter(x=>x.phase==='upcoming')
 return upcoming.find(x=>!x.full)??upcoming[0]
}
