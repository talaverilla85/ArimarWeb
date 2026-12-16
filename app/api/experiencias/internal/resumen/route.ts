import {timer} from '@/lib/telegramTimer'
import {reminders} from '@/lib/telegramGestion'
export const dynamic='force-dynamic'
export async function POST(req:Request){
 if(!timer(req)||process.env.VERCEL_ENV!=='production')return new Response(null,{status:403})
 try{await reminders();return new Response(null,{status:204})}
 catch{return new Response(null,{status:503})}
}
