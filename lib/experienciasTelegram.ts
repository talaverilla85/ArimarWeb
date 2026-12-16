import 'server-only'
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
function open(value:string,chat:string){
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
function telegram<T>(token:string,method:string,payload:object={}):Promise<T>{
 return new Promise((resolve,reject)=>{
  const fail=()=>reject(Error('telegram'))
  const req=request({hostname:'api.telegram.org',method:'POST',path:'/bot'+token+'/'+method,
   signal:AbortSignal.timeout(6000),headers:{'Content-Type':'application/json'}},res=>{
   let raw=''
   res.setEncoding('utf8')
   res.on('error',fail)
   res.on('data',chunk=>{raw+=chunk;if(raw.length>5000000)res.destroy(Error('limit'))})
   res.on('end',()=>{
    try{const data=JSON.parse(raw);if(data.ok)resolve(data.result);else fail()}catch{fail()}
   })
  })
  req.on('error',fail)
  req.end(JSON.stringify(payload))
 })
}
type Update={message?:{text?:string,date:number,chat:{type:string,id:number,title?:string}}}
export async function connect(token:string,code:string){
 if(!/^\d{5,16}:[\w-]{25,100}$/.test(token)||!/^\/vincular_[a-f0-9]{16}$/.test(code))return 'Revisa la clave de BotFather y el código.'
 if(token===process.env.PATA_TELEGRAM_BOT_TOKEN)return 'Usa el bot exclusivo de Experiencias.'
 const me=await telegram<{username:string}>(token,'getMe')
 const updates=await telegram<Update[]>(token,'getUpdates',{timeout:0})
 const found=updates.map(u=>u.message).filter(m=>m&&m.date*1000>Date.now()-900000&&
  ['group','supergroup'].includes(m.chat.type)&&[code,code+'@'+me.username].includes(m.text?.trim()||''))
 const chat=found[0]?.chat
 if(!chat||found.some(m=>m?.chat.id!==chat.id))return 'Envía el código en el grupo privado con el bot y vuelve a pulsar Conectar.'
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
 'Referencia '+e.id.slice(0,8)].join('\n'),
 reply_markup:{inline_keyboard:[[{text:'Gestionar inscripciones',url:'https://arimarfoodlab.es'+managementUrl(event)}]]}}
}
export async function notify(event:string,s:Register&{workshop?:Workshop},entry:Entry){
 try{
  const sql=db()
  const [table]=await sql`SELECT to_regclass('experiencias_telegram') IS NOT NULL AS ready`
  if(!table?.ready)return
  const [row]=await sql`SELECT chat,credential FROM experiencias_telegram WHERE singleton`
  if(!row)return
  try{
   await telegram(open(row.credential,row.chat),'sendMessage',{chat_id:row.chat,...notice(event,s,entry)})
  }catch{
   await sql`UPDATE experiencias_telegram SET last_error=true WHERE credential=${row.credential}`
   return
  }
  await sql`UPDATE experiencias_telegram SET last_error=false,last_sent=now() WHERE credential=${row.credential}`
 }catch{console.warn('No se pudo procesar el aviso de Experiencias')}
}
