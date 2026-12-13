import {db} from '@/lib/navidadDb'
import {scheduledBanner,type Banner} from '@/lib/avisosWeb'
import {nextWorkshop} from '@/lib/agendaPublica'
export const dynamic='force-dynamic'
export async function GET(){
 let banner:Banner|null=null
 try{
  const [row]=await db()`SELECT config FROM arimar_avisos_web WHERE id=true`
  banner=scheduledBanner(row.config)
  if(!banner&&row.config.automatic){
   const next=await nextWorkshop()
   if(next&&!next.full)banner={label:next.w.date.slice(8)+'/'+next.w.date.slice(5,7)+' · '+next.w.title,href:next.href}
  }
 }catch{return Response.json(null,{headers:{'Cache-Control':'no-store'}})}
 return Response.json(banner,{headers:{'Cache-Control':'public, max-age=0, s-maxage=30'}})
}
