import {activate,disconnect} from '@/lib/telegramGestion'
import {authenticated,validOrigin,db,json,body} from '@/lib/navidadDb'
import {initialize,connect,identify,PairingError} from '@/lib/experienciasTelegram'
export const dynamic='force-dynamic'
export async function POST(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión en Administración.'},401)
 if(!validOrigin(req))return json({error:'Origen no autorizado.'},403)
 try{
  const d=await body(req)
  if((d.action==='identify'||d.action==='connect')&&(typeof d.token!=='string'||!d.token.trim())){
   return json({error:'La clave no llegó al servidor. Recarga Mis talleres y vuelve a pegarla.'},400)
  }
  await initialize()
  if(d.action==='identify'&&typeof d.token==='string')return json({username:await identify(d.token.trim())})
  if(d.action==='connect'&&typeof d.token==='string'&&typeof d.code==='string'){
   const error=await connect(d.token.trim(),d.code)
   if(error)return json({error},400)
   await activate()
  }else if(d.action==='menu'){
   await activate()
  }else if(d.action==='disconnect'){
   await disconnect()
   await db()`DELETE FROM experiencias_telegram WHERE singleton`
  }else if(d.action!=='status')return json({error:'Operación no disponible.'},400)
  const [row]=await db()`SELECT title,last_error FROM experiencias_telegram WHERE singleton`
  return json({title:row?.title||'',failed:!!row?.last_error})
 }catch(e){
  if(e instanceof PairingError)return json({error:e.message},400)
  return json({error:'La web no pudo guardar o consultar la conexión. Recarga el panel y revisa el estado.'},503)
 }
}
