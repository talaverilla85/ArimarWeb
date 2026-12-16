import 'server-only'
import {btn,ref} from './tallerMenu'
import {createCipheriv,createDecipheriv,createHmac,randomBytes} from 'node:crypto'
import {request} from 'node:https'
import {db} from './navidadDb'
import {christmas,managementUrl,totals,workshopDate,type Register,type Workshop,type Entry} from './tallerNavidad'

function key(){
 const secret=process.env.PATA_ADMIN_SESSION_SECRET
 if(!secret)throw Error('config')
 return createHmac('sha256',secret).update('arimar/experiencias/telegram/v1').digest()
}
function seal(token:string,chat:string){
 const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key(),iv)
 cipher.setAAD(Buffer.from(chat))
 const data=Buffer.concat([cipher.update(token),cipher.final()])
 return Buffer.concat([iv,cipher.getAuthTag(),data]).toString('base64')
}
export function open(value:string,chat:string){
 const b=Buffer.from(value,'base64'),cipher=createDecipheriv('aes-256-gcm',key(),b.subarray(0,12))
 cipher.setAAD(Buffer.from(chat))
 cipher.setAuthTag(b.subarray(12,28))
 return Buffer.concat([cipher.update(b.subarray(28)),cipher.final()]).toString()
}
export async function initialize(){
 await db()`CREATE TABLE IF NOT EXISTS experiencias_telegram (
 singleton boolean primary key default true check(singleton), chat text not null, title text not null,
 credential text not null, last_error boolean not null default false, last_sent timestamptz)`
}
export class PairingError extends Error{}
export function telegram<T>(token:string,method:string,payload:object={}):Promise<T>{
 return new Promise((resolve,reject)=>{
  const fail=()=>reject(new PairingError('Telegram no respondió a tiempo. Pulsa de nuevo para reintentar.'))
  const req=request({hostname:'api.telegram.org',method:'POST',path:'/bot'+token+'/'+method,
   signal:AbortSignal.timeout(6000),headers:{'Content-Type':'application/json'}},res=>{
   let raw=''
   res.setEncoding('utf8')
   res.on('error',fail)
   res.on('data',chunk=>{raw+=chunk;if(raw.length>5000000)res.destroy(Error('limit'))})
   res.on('end',()=>{
    try{const data=JSON.parse(raw);if(data.ok||data.description?.includes('message is not modified'))resolve(data.result)
    else reject(new PairingError(data.error_code===401||method==='getMe'?'Telegram no reconoce la clave. Copia el token completo de BotFather.':
     data.error_code===409?'Otro servicio está recibiendo los mensajes del bot. Comprueba que sea el bot exclusivo de Experiencias.':
     data.error_code===429?'Telegram pide esperar. Vuelve a probar en un minuto.':
     method==='sendMessage'?'El bot encontró el grupo pero no pudo escribir. Revisa si puede enviar mensajes.':
     'Telegram no permitió consultar el grupo. Comprueba que el bot siga dentro.'))}catch{fail()}
   })
  })
  req.on('error',fail)
  req.end(JSON.stringify(payload))
 })
}
type Update={message?:{text?:string,date:number,chat:{type:string,id:number,title?:string}}}
export async function identify(token:string){
 if(!/^\d{5,16}:[\w-]{25,100}$/.test(token))throw new PairingError('Pega solo el token completo de BotFather, incluidos los números del principio.')
 if(token===process.env.PATA_TELEGRAM_BOT_TOKEN)throw new PairingError('Usa el bot exclusivo de Experiencias.')
 const me=await telegram<{username:string,can_join_groups?:boolean}>(token,'getMe')
 if(me.can_join_groups===false)throw new PairingError('Activa /setjoingroups en BotFather para este bot.')
 return me.username
}
export async function connect(token:string,code:string){
 const username=await identify(token)
 const prefix='/vincular@'+username+' '
 if(!code.startsWith(prefix)||!/^[a-f0-9]{16}$/.test(code.slice(prefix.length)))return 'Vuelve a comprobar la clave y copia el mensaje completo.'
 const updates=await telegram<Update[]>(token,'getUpdates',{timeout:0,limit:100})
 const found=updates.map(u=>u.message).filter(m=>m&&m.date*1000>Date.now()-900000&&
  ['group','supergroup'].includes(m.chat.type)&&code===m.text?.trim().replace(/\s+/g,' '))
 const chat=found[0]?.chat
 if(!chat||found.some(m=>m?.chat.id!==chat.id))return 'El bot aún no ha recibido este código. Envíalo completo en el grupo donde está @'+username+' y vuelve a pulsar Conectar. El bot responderá al pulsar el botón.'
 const id=String(chat.id)
 const count=await telegram<number>(token,'getChatMemberCount',{chat_id:id})
 const info=await telegram<{username?:string}>(token,'getChat',{chat_id:id})
 if(info.username||count>3)return 'Usa un grupo privado con un máximo de dos personas y el bot.'
 const encrypted=seal(token,id)
 await telegram(token,'sendMessage',{chat_id:id,text:'✅ Prueba de AriMar Experiencias. Aquí recibiréis las nuevas solicitudes y avisos de lista de espera.'})
 await db()`INSERT INTO experiencias_telegram(singleton,chat,title,credential,last_sent) VALUES(true,${id},${chat.title||'Grupo privado'},${encrypted},now())
 ON CONFLICT(singleton) DO UPDATE SET chat=excluded.chat,title=excluded.title,credential=excluded.credential,last_error=false,last_sent=now()`
 return null
}
export function notice(event:string,s:Register&{workshop?:Workshop},e:Entry){
 const w=s.workshop||christmas,{free,confirmed,waiting}=totals(s)
 return {text:[waiting.has(e.id)?'🟠 Nueva solicitud en lista de espera':'🔔 Nueva inscripción pendiente de confirmar',
 w.title,workshopDate(w.date)+' · '+w.time+' h',
 e.adults+' adulto'+(e.adults===1?'':'s')+(e.kids?' · '+e.kids+' menor'+(e.kids===1?'':'es'):''),
 confirmed+' de '+s.capacity+' plazas confirmadas · '+free+' libres tras las solicitudes',
 free<=2?(free===0?'Sin plazas libres para nuevas solicitudes':'Últimas plazas disponibles'):'',
 'Referencia '+e.id.slice(0,8)].join('\n'),
 reply_markup:{inline_keyboard:[[btn('Ver solicitud','entry:'+ref(event)+':'+ref(e.id)),btn('Menú','home')],[{text:'Gestionar inscripciones',url:'https://arimarfoodlab.es'+managementUrl(event)}]]}}
}
export async function notify(event:string,s:Register&{workshop?:Workshop},entry:Entry){
 try{
  const sql=db()
  const [table]=await sql`SELECT to_regclass('experiencias_telegram') IS NOT NULL AS ready`
  if(!table?.ready)return
  const [row]=await sql`SELECT chat,credential FROM experiencias_telegram WHERE singleton`
  if(!row)return
  try{
   await telegram(open(row.credential,row.chat),'sendMessage',{chat_id:row.chat,protect_content:true,...notice(event,s,entry)})
  }catch{
   await sql`UPDATE experiencias_telegram SET last_error=true WHERE credential=${row.credential}`
   return
  }
  await sql`UPDATE experiencias_telegram SET last_error=false,last_sent=now() WHERE credential=${row.credential}`
 }catch{console.warn('No se pudo procesar el aviso de Experiencias')}
}
