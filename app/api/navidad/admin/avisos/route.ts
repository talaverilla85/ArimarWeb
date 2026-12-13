import {authenticated,validOrigin,db,json,body} from '@/lib/navidadDb'
import {validatePlan} from '@/lib/avisosWeb'
export const dynamic='force-dynamic'
export async function GET(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión en administración.'},401)
 try{
  const [row]=await db()`SELECT revision,config FROM arimar_avisos_web WHERE id=true`
  return json({revision:row.revision,...row.config})
 }catch{return json({error:'No se pudieron cargar los avisos.'},503)}
}
export async function POST(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión en administración.'},401)
 if(!validOrigin(req))return json({error:'Origen no autorizado.'},403)
 try{
  const d=await body(req)
  let config
  try{config=validatePlan(d)}catch(e){return json({error:(e as Error).message},400)}
  const [saved]=await db()`UPDATE arimar_avisos_web SET revision=revision+1,config=${JSON.stringify(config)}::jsonb,updated_at=now() WHERE id=true AND revision=${d.revision} RETURNING revision`
  if(!saved)return json({error:'Los avisos han cambiado. Actualiza la página.'},409)
  return json({...config,revision:saved.revision})
 }catch{return json({error:'No se pudieron guardar los avisos.'},503)}
}
