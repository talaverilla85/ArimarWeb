import 'server-only'
import {createHmac,timingSafeEqual} from 'node:crypto'
import {db} from './navidadDb'
import {open,telegram} from './experienciasTelegram'
import {mainMenu,operate,screen,btn,ref,dashboard,type Course} from './tallerMenu'
import {christmas,christmasKey,phase} from './tallerNavidad'

const url='https://arimarfoodlab.es/api/experiencias/telegram'
type Config={chat:string,credential:string,owner_id:string,second_id:string|null,binding:string}
type Member={user:{id:number},status:string}
type Actor={id:number,first_name:string,is_bot?:boolean}
type Message={chat:{id:number,type:string,username?:string},message_id:number,text?:string,from?:Actor}
type Update={callback_query?:{from:Actor,id:string,data?:string,message?:Message},message?:Message}
const secret=(c:Config)=>createHmac('sha256',process.env.PATA_ADMIN_SESSION_SECRET!).update('bot-hooks:'+c.credential).digest('hex')
const token=(c:Config)=>open(c.credential,c.chat)
async function config(){
 const [c]=await db()`SELECT t.chat,t.credential,a.owner_id,a.second_id,a.binding FROM experiencias_telegram t LEFT JOIN experiencias_telegram_control a ON a.singleton WHERE t.singleton`
 return c as Config|undefined
}
async function courses(){
 return await db()`SELECT event_key,data,revision FROM experiencias_reales WHERE event_key=${christmasKey} OR event_key LIKE 'curso-%'` as Course[]
}
async function privateRoom(c:Config){
 const [count,chat]=await Promise.all([telegram<number>(token(c),'getChatMemberCount',{chat_id:c.chat}),telegram<{username?:string}>(token(c),'getChat',{chat_id:c.chat})])
 return !chat.username&&count<=3
}
async function send(c:Config,page:ReturnType<typeof screen>){
 return telegram<{message_id:number}>(token(c),'sendMessage',{chat_id:c.chat,protect_content:true,...page})
}
export async function activate(){
 const sql=db(),c=await config()
 if(!c||!await privateRoom(c))throw Error('private')
 const team=await telegram<Member[]>(token(c),'getChatAdministrators',{chat_id:c.chat})
 const owner=team.find(m=>m.status==='creator')
 if(!owner)throw Error('owner')
 const bind=ref(c.credential)
 const ownerId=String(owner.user.id)
 await sql`INSERT INTO experiencias_telegram_control(singleton,owner_id,binding,state) VALUES(true,${ownerId},${bind},'installing')
 ON CONFLICT(singleton) DO UPDATE SET owner_id=excluded.owner_id,binding=excluded.binding,
 second_id=CASE WHEN experiencias_telegram_control.binding=excluded.binding AND experiencias_telegram_control.owner_id=excluded.owner_id THEN experiencias_telegram_control.second_id ELSE NULL END,
 provision=false,state='installing',updated_at=now()`
 const existing=await telegram<{url:string}>(token(c),'getWebhookInfo')
 if(existing.url&&existing.url!==url)throw Error('occupied')
 await telegram(token(c),'setWebhook',{url,secret_token:secret(c),allowed_updates:['callback_query','message'],max_connections:1})
 await telegram(token(c),'setMyCommands',{commands:[{command:'menu',description:'Abrir AriMar Experiencias'}]})
 const page=mainMenu(await courses())
 const msg=await send(c,{...page,text:page.text+'\n\nLa segunda persona puede pulsar un botón para solicitar acceso. Quien creó el grupo debe aprobarlo.'})
 await telegram(token(c),'pinChatMessage',{chat_id:c.chat,message_id:msg.message_id,disable_notification:true}).catch(()=>{})
 await sql`UPDATE experiencias_telegram_control SET state='active',updated_at=now() WHERE singleton`
}
export async function disconnect(){
 const c=await config()
 if(c&&c.binding===ref(c.credential))await telegram(token(c),'deleteWebhook')
 await db()`DELETE FROM experiencias_telegram_control WHERE singleton`
}
export async function webhook(req:Request){
 const header=req.headers.get('x-telegram-bot-api-secret-token')||''
 if(!/^[a-f0-9]{64}$/.test(header))return false
 const c=await config()
 if(!c||c.binding!==ref(c.credential)||!timingSafeEqual(Buffer.from(header),Buffer.from(secret(c))))return false
 const update:Update=await req.json()
 const cb=update.callback_query,m=cb?.message||update.message,actor=cb?.from||m?.from
 if(!m||!actor||actor.is_bot||String(m.chat.id)!==c.chat||m.chat.username||!['group','supergroup'].includes(m.chat.type))return true
 if(!cb&&!/^\/menu(?:@\w+)?$/i.test(m.text||''))return true
 const uid=String(actor.id),name=actor.first_name.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').slice(0,35)
 const answer=async(text:string)=>{if(cb)await telegram(token(c),'answerCallbackQuery',{callback_query_id:cb.id,text}).catch(()=>{})}
 const edit=async(page:ReturnType<typeof screen>)=>{
  if(!cb)return send(c,page)
  return telegram(token(c),'editMessageText',{...page,chat_id:c.chat,message_id:m.message_id}).catch(()=>send(c,page))
 }
 if(!await privateRoom(c)){await answer('Se necesita un grupo privado con dos personas como máximo.');return true}
 const action=cb?.data||'home'
 if(uid!==c.owner_id&&uid!==c.second_id){
  if(c.second_id||!cb||action.startsWith('approve:')){await answer('Solo los dos responsables pueden usar el menú.');return true}
  await answer('El creador del grupo debe aprobar tu acceso.')
  const [first]=await db()`INSERT INTO experiencias_telegram_avisos(notice_id) VALUES(${'access:'+c.binding+':'+uid+':'+Math.floor(Date.now()/300000)}) ON CONFLICT DO NOTHING RETURNING notice_id`
  if(first)await send(c,screen('¿Autorizar a '+name+' como segunda persona para gestionar los talleres? Comprueba su identidad antes de aceptar.',[[btn('Autorizar a '+name,'approve:'+uid),btn('No permitir','home')]]))
  return true
 }
 if(action.startsWith('approve:')){
  const id=action.slice(8)
  if(uid!==c.owner_id||!/^\d+$/.test(id)||id===uid){await answer('Solo puede autorizar el creador del grupo.');return true}
  const [accepted]=await db()`UPDATE experiencias_telegram_control SET second_id=${id} WHERE singleton AND binding=${c.binding} AND second_id IS NULL RETURNING singleton`
  await answer(accepted?'Acceso autorizado':'Ya hay dos responsables.')
  await edit(mainMenu(await courses()))
  return true
 }
 await answer('AriMar Experiencias')
 const result=operate(await courses(),action,name)
 if(result.save){
  const row=result.save
  const [ok]=await db()`UPDATE experiencias_reales SET revision=revision+1,data=${JSON.stringify(row.data)}::jsonb,updated_at=now() WHERE event_key=${row.event_key} AND revision=${row.revision} RETURNING revision`
  if(!ok){await edit(screen('Otra persona acaba de modificar la lista. Revisa antes de repetir.',[[btn('Actualizar','view:'+ref(row.event_key))]]));return true}
 }
 await edit(result.page)
 return true
}

export function alarm(row:Course,now:number){
 const w=row.data.workshop||christmas
 const civil=Date.parse(w.date+'T'+w.time+':00Z')
 const local=new Intl.DateTimeFormat('en-GB',{timeZone:'Atlantic/Canary',hourCycle:'h23',hour:'2-digit'}).format(civil)
 const start=civil-((Number(local)-new Date(civil).getUTCHours()+24)%24)*3600000
 const mins=(start-now)/60000
 if(mins<=-w.duration&&mins> -w.duration-720)return ['end','📊 Resumen al finalizar']
 if(mins<=30&&mins> -w.duration)return ['roll','📋 Hora de pasar lista']
 if(mins<=1440&&mins>30)return ['day','🗓 Resumen previo del taller']
 return null
}
export async function reminders(){
 const c=await config()
 if(!c||c.binding!==ref(c.credential))return
 const events=await courses()
 const due=events.filter(row=>alarm(row,Date.now()))
 if(!due.length||!await privateRoom(c))return
 for(const row of due){
  const alarmInfo=alarm(row,Date.now())
  if(!alarmInfo)continue
  const w=row.data.workshop||christmas
  const key=[c.binding,row.event_key,w.date,w.time,alarmInfo[0]].join(':')
  const [ok]=await db()`INSERT INTO experiencias_telegram_avisos(notice_id) VALUES(${key}) ON CONFLICT DO NOTHING RETURNING notice_id`
  if(!ok)continue
  try{await send(c,dashboard(row,alarmInfo[1]))}
  catch{await db()`DELETE FROM experiencias_telegram_avisos WHERE notice_id=${key}`;throw Error('delivery')}
 }
}
