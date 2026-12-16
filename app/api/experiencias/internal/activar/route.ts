import {timer} from '@/lib/telegramTimer'
import {activate} from '@/lib/telegramGestion'
import {db} from '@/lib/navidadDb'
export const dynamic='force-dynamic'
// Only a pre-authorized provisioning job can run. No configuration from the request.
export async function POST(req:Request){
 if(!timer(req))return new Response(null,{status:403})
 if(process.env.VERCEL_ENV!=='production')return new Response(null,{status:404})
 const sql=db()
 const [job]=await sql`UPDATE experiencias_telegram_control SET provision=false,state='starting',updated_at=now() WHERE singleton AND provision AND updated_at>now()-interval '5 minutes' RETURNING singleton`
 if(!job)return new Response(null,{status:404})
 try{await activate();return new Response('OK')}
 catch(e){
  const reason=e instanceof Error&&['private','owner','occupied'].includes(e.message)?e.message:'setup_failed'
  await sql`UPDATE experiencias_telegram_control SET state=${reason} WHERE singleton`
  return new Response(null,{status:503})
 }
}
