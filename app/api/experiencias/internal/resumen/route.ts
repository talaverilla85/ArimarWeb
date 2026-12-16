import {createHash,timingSafeEqual} from 'node:crypto'
import {reminders} from '@/lib/telegramGestion'
export const dynamic='force-dynamic'
const digest=(s:string)=>createHash('sha256').update(s).digest()
export async function GET(req:Request){
 const secret=process.env.CRON_SECRET
 if(!secret||!timingSafeEqual(digest(req.headers.get('authorization')||''),digest('Bearer '+secret)))return new Response(null,{status:403})
 try{await reminders();return new Response(null,{status:204})}
 catch{return new Response(null,{status:503})}
}
