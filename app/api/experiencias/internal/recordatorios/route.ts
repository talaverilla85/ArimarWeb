import {reminders} from '@/lib/telegramGestion'
import {createHash,timingSafeEqual} from 'node:crypto'
import {db,json} from '@/lib/navidadDb'
import {prepareReminders,type State} from '@/lib/experiencias'

export const dynamic='force-dynamic'
const digest=(value:string)=>createHash('sha256').update(value).digest()

export async function GET(req:Request){
 const secret=process.env.CRON_SECRET
 if(!secret||!timingSafeEqual(digest(req.headers.get('authorization')||''),digest('Bearer '+secret)))return json({error:'Acceso restringido.'},401)
 try{
  await reminders().catch(()=>console.warn('Resumen Telegram pendiente'))
  const sql=db()
  for(let i=0;i<3;i++){
   const [row]=await sql`SELECT revision,data FROM experiencias_demo WHERE id=true`
   if(!row)return json({prepared:0})
   const state=row.data as State
   const prepared=prepareReminders(state)
   if(!prepared)return json({prepared})
   const saved=await sql`UPDATE experiencias_demo SET revision=revision+1,data=${JSON.stringify(state)}::jsonb,updated_at=now() WHERE id=true AND revision=${row.revision} RETURNING revision`
   if(saved.length)return json({prepared})
  }
  return json({error:'Datos en actualización.'},409)
 }catch{return json({error:'No se pudieron preparar los recordatorios.'},503)}
}
