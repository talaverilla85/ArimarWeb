import {createHmac} from 'node:crypto'
import {db,validOrigin} from '@/lib/navidadDb'
import {canaryDate} from '@/lib/navidadSeason'

export async function POST(req: Request) {
  if(!validOrigin(req) || req.headers.get('x-arimar-consent')!=='accepted') return new Response(null,{status:403})
  const key=process.env.PATA_ADMIN_SESSION_SECRET
  if(!key) return new Response(null,{status:503})
  const id=await req.text()
  if(!/^[a-f0-9]{32}$/.test(id)) return new Response(null,{status:400})
  const browser=createHmac('sha256',key).update('hoy-visita:'+id).digest('hex')
  const today=canaryDate()
  try {
    await db()`WITH purge AS (DELETE FROM arimar_hoy_visitas WHERE dia < ${today}::date-89)
      INSERT INTO arimar_hoy_visitas(dia,navegador) VALUES (${today}::date,${browser})
      ON CONFLICT (dia,navegador) DO UPDATE SET vistas=arimar_hoy_visitas.vistas+1`
    return new Response(null,{status:204})
  } catch {return new Response(null,{status:503})}
}
