import {authenticated,validOrigin,db,json,body} from '@/lib/navidadDb'
import {initialize,connect} from '@/lib/experienciasTelegram'
export const dynamic='force-dynamic'
export async function POST(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión en Administración.'},401)
 if(!validOrigin(req))return json({error:'Origen no autorizado.'},403)
 try{
  const d=await body(req)
  await initialize()
  if(d.action==='connect'&&typeof d.token==='string'&&typeof d.code==='string'){
   const error=await connect(d.token.trim(),d.code)
   if(error)return json({error},400)
  }else if(d.action==='disconnect'){
   await db()`DELETE FROM experiencias_telegram WHERE singleton`
  }else if(d.action!=='status')return json({error:'Operación no disponible.'},400)
  const [row]=await db()`SELECT title,last_error FROM experiencias_telegram WHERE singleton`
  return json({title:row?.title||'',failed:!!row?.last_error})
 }catch{return json({error:'No se pudo completar la conexión. Comprueba la clave y que el bot pueda enviar mensajes al grupo.'},503)}
}
