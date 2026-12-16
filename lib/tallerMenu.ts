import {createHash} from 'node:crypto'
import {christmas,phase,workshopDate,persons,arrived,totals,changeEntry,managementUrl,type Workshop,type Register,type Entry} from './tallerNavidad'

export type Course={event_key:string,revision:number,data:Register&{workshop?:Workshop}}
type Button={text:string,callback_data?:string,url?:string}
export const ref=(key:string)=>createHash('sha256').update(key).digest('hex').slice(0,12)
const clean=(s:string)=>s.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').trim()
export const btn=(text:string,callback_data:string):Button=>({text,callback_data})
export const screen=(text:string,rows:Button[][])=>({text,reply_markup:{inline_keyboard:rows}})
const home=btn('🏠 Menú','home')
export const panel=(id:string)=>({text:'Abrir en la web',url:'https://arimarfoodlab.es'+managementUrl(id)})
const workshop=(c:Course)=>c.data.workshop||christmas
const day=(c:Course)=>workshop(c).date+' '+workshop(c).time
const size=(es:Entry[])=>es.reduce((n,e)=>n+persons(e),0)
const present=(es:Entry[])=>es.reduce((n,e)=>n+arrived(e),0)
const mark=(e:Entry)=>e.attendance==='absent'?'❌':e.attendance==='partial'?'🟡':e.attendance==='present'?'✅':'⚪'
const paginate=(rows:Button[][],p:number,link:(n:number)=>string)=>{
 const out=rows.slice(p*8,p*8+8),nav=[]
 if(p)nav.push(btn('‹ Anterior',link(p-1)))
 if(rows.length>(p+1)*8)nav.push(btn('Siguiente ›',link(p+1)))
 if(nav.length)out.push(nav)
 return out
}
export function summaryText(c:Course){
 const s=c.data,w=workshop(c),t=totals(s),yes=s.entries.filter(x=>x.status==='confirmed')
 const pending=s.entries.filter(x=>x.status==='request'&&!t.waiting.has(x.id))
 const wait=s.entries.filter(x=>t.waiting.has(x.id))
 const unmarked=size(yes.filter(x=>!x.attendance))
 return [clean(w.title),workshopDate(w.date)+' · '+w.time+' h',
  'Confirmadas · '+t.confirmed+' de '+s.capacity+' plazas',
  'Pendientes · '+size(pending)+' personas  |  En espera · '+size(wait),
  'Libres tras solicitudes · '+t.free+(s.paused?' · Inscripción pausada':''),
  'Asistencia · '+present(yes)+' presentes · '+(t.confirmed-present(yes)-unmarked)+' ausentes · '+unmarked+' sin marcar'].join('\n')
}
export function dashboard(c:Course,info=''){
 const k=ref(c.event_key)
 return screen((info?info+'\n\n':'')+summaryText(c),[
  [btn('👥 Inscritos','yes:'+k),btn('📋 Pasar lista','roll:'+k)],
  [btn('📥 Pendientes','pending:'+k),btn('⏳ Espera','wait:'+k)],
  [btn('Cancelaciones','cancelled:'+k),btn('📊 Resumen','view:'+k)],
  [home,panel(c.event_key)]])
}
export function mainMenu(all:Course[],history=false,page=0){
 const sorted=all.filter(c=>(phase(c.data.workshop,Date.now())==='finished')===history)
 .sort((a,b)=>day(a).localeCompare(day(b))*(history?-1:1))
 const rows=sorted.map(c=>[btn(workshop(c).date.slice(5).split('-').reverse().join('/')+' · '+clean(workshop(c).title).slice(0,43),'view:'+ref(c.event_key))])
 const list=paginate(rows,page,n=>(history?'past':'home')+'::'+n)
 if(history)list.push([home])
 else list.push([btn('🗓 Finalizados','past'),btn('🔄 Actualizar','home')])
 return screen('AriMar Experiencias\n'+(history?'Talleres finalizados':'Próximos talleres y en curso')+'\n'+(rows.length?'Elige un taller para gestionarlo.':'Sin talleres en esta sección.'),list)
}
const actions=['confirm','cancel','standby','release','present','absent','partial','reset']
export function operate(all:Course[],command:string,actor:string){
 const [a,k,id,version,q]=command.split(':')
 const pg=(v:string)=>/^\d{1,4}$/.test(v)?Number(v):0
 if(a==='home'||a==='past')return {page:mainMenu(all,a==='past',pg(id))}
 const matches=all.filter(x=>ref(x.event_key)===k)
 if(matches.length!==1)return {page:mainMenu(all)}
 const c=matches[0],s=c.data,t=totals(s),w=workshop(c)
 const view=btn('‹ Taller','view:'+k)
 const groups:Record<string,string>={roll:'Pasar lista',yes:'Inscritos',pending:'Solicitudes pendientes',wait:'Lista de espera',cancelled:'Cancelaciones'}
 const roll=(index:number,info='')=>{
  const list=s.entries.filter(x=>a==='pending'?x.status==='request'&&!t.waiting.has(x.id):a==='wait'?t.waiting.has(x.id):a==='cancelled'?x.status==='cancelled':x.status==='confirmed')
  const rows=list.map(x=>[btn((x.status==='confirmed'?mark(x)+' ':'')+clean(x.name).slice(0,36)+' · '+(x.attendance?arrived(x)+'/':'')+persons(x), 'entry:'+k+':'+ref(x.id))])
  const mode=groups[a]?a:'roll'
  return screen((info?info+'\n':'')+clean(w.title)+'\n'+groups[mode]+' · '+list.length+' grupos'+
   (mode==='roll'?'\n'+present(list)+' de '+size(list)+' presentes · ⚪ sin marcar':'')+
   (list.length?'':'\nNo hay inscripciones en esta sección.'),[...paginate(rows,index,n=>mode+':'+k+':'+n),[view,home]])
 }
 if(Object.prototype.hasOwnProperty.call(groups,a))return {page:roll(pg(id))}
 const entries=s.entries.filter(x=>ref(x.id)===id)
 if(entries.length!==1)return {page:dashboard(c)}
 const e=entries[0],n=persons(e),yes=e.status==='confirmed'
 const action=(act:string,value='')=>[act,k,id,c.revision,value].join(':')
 const label=clean(e.name)+' · '+n+' plazas'
 if(actions.includes(a)){
  if(String(c.revision)!==version)return {page:dashboard(c,'La lista cambió. Vuelve a seleccionar la inscripción.')}
  const error=changeEntry(s,e,a,Number(q),actor)
  if(error)return {page:dashboard(c,error)}
  const msg:Record<string,string>={confirm:'Confirmación',cancel:'Cancelación',standby:'En espera',release:'Solicitud reactivada',present:'Asistencia completa',absent:'Ausencia',reset:'Asistencia pendiente',partial:'Asistencia '+q+'/'+n}
  let info=msg[a]+' · '+label+' · '+actor
  if(a==='cancel'&&totals(s).free>t.free)info+='\nHay plazas disponibles.'
  if(a==='cancel'&&s.entries.some(x=>x.status==='request'&&t.waiting.has(x.id)&&!totals(s).waiting.has(x.id)))info+='\nRevisa las solicitudes que han salido de espera.'
  const pos=s.entries.filter(x=>x.status==='confirmed').indexOf(e)
  return {save:c,page:['present','absent','partial','reset'].includes(a)?roll(Math.floor(pos/8),info):dashboard(c,info)}
 }
 const back=btn('‹ Volver','entry:'+k+':'+id)
 if(a==='ask'&&e.status!=='cancelled')return {page:screen('¿Cancelar esta inscripción?\n'+w.title+'\n'+label+'\nSe guardará como cancelada.',[[btn('Sí, cancelar',action('cancel'))],[back]])}
 if(a==='qty'&&yes){
  const rows:Button[][]=[]
  for(let i=1;i<n;i+=4)rows.push(Array.from({length:Math.min(4,n-i)},(_,j)=>btn(String(i+j),action('partial',String(i+j)))))
  return {page:screen(label+'\n¿Cuántas personas han llegado en total?', [...rows,[back]])}
 }
 const status=yes?'Confirmada':e.status==='cancelled'?'Cancelada':t.waiting.has(e.id)?'En espera':'Pendiente de confirmar'
 const rows:Button[][]=[]
 if(yes){
  rows.push([btn('✅ Todos',action('present')),btn('❌ Ninguno',action('absent'))])
  if(n>1)rows.push([btn('Asistencia parcial','qty:'+k+':'+id)])
  if(e.attendance)rows.push([btn('Borrar marca',action('reset'))])
  rows.push([btn('📋 Pasar lista','roll:'+k)])
 }else if(e.status==='request'){
  if(t.confirmed+n<=s.capacity)rows.push([btn('✅ Confirmar inscripción',action('confirm'))])
  if(e.standby)rows.push([btn('Devolver a solicitudes',action('release'))])
  else if(!t.waiting.has(e.id))rows.push([btn('Pasar a espera',action('standby'))])
 }
 if(e.status!=='cancelled'){
  if(/^\d{8,15}$/.test(e.phone))rows.push([{text:'Abrir WhatsApp',url:'https://wa.me/'+e.phone}])
  rows.push([btn('Cancelar inscripción…','ask:'+k+':'+id)])
 }
 rows.push([view,home])
 return {page:screen([w.title,label,status,e.kids?e.adults+' adultos · '+e.kids+' menores':'',
  yes?(e.attendance?mark(e)+' '+arrived(e)+' de '+n+' presentes':'Sin pasar lista'):'',
  e.operator?'Último cambio · '+clean(e.operator):''].filter(Boolean).join('\n'),rows)}
}
