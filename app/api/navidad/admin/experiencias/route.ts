import {authenticated,validOrigin,db,json,body} from '@/lib/navidadDb'
import {initial,type State} from '@/lib/experiencias'
import {change} from '@/lib/experienciasLogic'
export const dynamic='force-dynamic'
async function load(){const r=await db()`SELECT revision,data FROM experiencias_demo WHERE id=true`;return r[0]?{revision:Number(r[0].revision),state:r[0].data as State}:{revision:0,state:initial}}
export async function GET(req:Request){if(!authenticated(req))return json({error:'Inicia sesión en administración.'},401);try{return json(await load())}catch{return json({error:'No se pudo cargar la demostración.'},503)}}
export async function POST(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión en administración.'},401)
 if(!validOrigin(req))return json({error:'Origen no autorizado.'},403)
 try{
  const d=await body(req),old=await load()
  if(d.revision!==old.revision)return json({error:'Los datos han cambiado. Actualiza e inténtalo otra vez.'},409)
  let state:State;try{state=change(old.state,d)}catch(e){return json({error:e instanceof Error?e.message:'Datos incorrectos.'},400)}
  const sql=db()
  await sql`INSERT INTO experiencias_demo(id,revision,data) VALUES(true,0,${JSON.stringify(initial)}::jsonb) ON CONFLICT(id) DO NOTHING`
  const r=await sql`UPDATE experiencias_demo SET revision=revision+1,data=${JSON.stringify(state)}::jsonb,updated_at=now() WHERE id=true AND revision=${old.revision} RETURNING revision`
  if(!r.length)return json({error:'Los datos han cambiado. Actualiza e inténtalo otra vez.'},409)
  return json({state,revision:Number(r[0].revision)})
 }catch{return json({error:'No se pudo guardar la demostración.'},503)}
}
