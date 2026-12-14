import {authenticated,db,json} from '@/lib/navidadDb'
import {canaryDate} from '@/lib/navidadSeason'
export const dynamic='force-dynamic'
function valid(day:string){
  return /^\d{4}-\d{2}-\d{2}$/.test(day)&&Number.isFinite(Date.parse(day))&&new Date(day).toISOString().slice(0,10)===day
}
export async function GET(req:Request){
  if(!authenticated(req))return json({error:'Inicia sesión en administración.'},401)
  const params=new URL(req.url).searchParams
  const from=params.get('from')||'',to=params.get('to')||'',today=canaryDate()
  if(!valid(from)||!valid(to)||from>to||to>today||Date.parse(today)-Date.parse(from)>89*86400000)
    return json({error:'Elige fechas de los últimos 90 días.'},400)
  try {
    const rows=await db()`SELECT to_char(dia,'YYYY-MM-DD') AS day,
      COALESCE(sum(vistas),0)::int AS views,count(distinct navegador)::int AS browsers
      FROM arimar_hoy_visitas WHERE dia BETWEEN ${from}::date AND ${to}::date
      GROUP BY GROUPING SETS ((dia),()) ORDER BY dia DESC NULLS FIRST`
    return json({total:rows[0],days:rows.slice(1)})
  }catch{return json({error:'No se han podido consultar las visitas.'},503)}
}
