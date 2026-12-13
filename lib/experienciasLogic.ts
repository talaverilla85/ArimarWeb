import {randomUUID} from 'node:crypto'
import {upcoming,waitingGroups,occupied,initial,family,quote,bookingTotal,type State,type Experience,type Session,type Booking,type Review} from './experiencias'
const fail=(msg:string):never=>{throw new Error(msg)}
const txt=(v:unknown,n:number,min=0)=>{if(typeof v!=='string'||v.trim().length<min||v.trim().length>n)fail('Revisa los textos del formulario.');return (v as string).trim()}
const num=(v:unknown,min:number,max:number)=>{if(typeof v!=='number'||!Number.isInteger(v)||v<min||v>max)fail('Revisa las cantidades y el precio.');return v as number}
const img=(v:unknown)=>{const t=txt(v,300,1);if((!/^\/images\/[a-zA-Z0-9_./-]+\.(jpg|jpeg|webp|png)$/i.test(t)&&!/^\/api\/navidad\/admin\/experiencias\/foto\?id=[a-f0-9-]{36}$/i.test(t))||t.includes('..'))fail('Selecciona o sube una fotografía válida.');return t}
const link=(v:unknown)=>{const t=txt(v,500);if(t&&!/^https:\/\/[^\s]+$/i.test(t))fail('El enlace debe comenzar por https://.');return t}
const id=(v:unknown)=>txt(v,80,1)
const fresh=()=>randomUUID()
const bool=(v:unknown)=>v===true
const date=(v:unknown)=>{const t=txt(v,10,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(t)||!Number.isFinite(Date.parse(t+'T12:00:00Z'))||new Date(t+'T12:00:00Z').toISOString().slice(0,10)!==t)fail('Fecha incorrecta.');return t}
const time=(v:unknown)=>{const t=txt(v,5,5);if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))fail('Hora incorrecta.');return t}
export function change(old:State,d:Record<string,unknown>,now=Date.now()):State{
 const s:State=structuredClone(old)
 // Expired holds move to waiting on the next change, never occupy paid seats.
 for(const b of s.bookings)if(b.status==='pending'&&Date.parse(b.expires)<=now){b.status='waitlist';b.expires=''}
 const findSession=(v:unknown)=>s.sessions.find(c=>c.id===id(v))||fail('Convocatoria no encontrada.')
 const findBooking=(v:unknown)=>s.bookings.find(b=>b.id===id(v))||fail('Inscripción no encontrada.')
 const exp=(v:unknown)=>s.experiences.find(e=>e.id===id(v))||fail('Experiencia no encontrada.')
 switch(d.action){
 case 'experience':{
  const prev=d.id?s.experiences.find(e=>e.id===id(d.id)):undefined
  const e:Experience={id:prev?.id||fresh(),title:txt(d.title,100,2),theme:txt(d.theme,70,2),subtitle:txt(d.subtitle,160),description:txt(d.description,1600,5),menu:txt(d.menu,1000,1).split('\n').map(t=>t.trim()).filter(Boolean).slice(0,20),image:img(d.image),duration:num(d.duration,30,360),recipeUrl:link(d.recipeUrl),active:bool(d.active)}
  if(prev)Object.assign(prev,e);else s.experiences.push(e);break}
 case 'session':{
  const prev=d.id?findSession(d.id):undefined
  const e=exp(d.experienceId),capacity=num(d.capacity,1,80),price=num(d.price,100,100000),familyExtra=d.familyExtra===undefined||d.familyExtra===null?undefined:num(d.familyExtra,0,100000)
  if(familyExtra!==undefined&&capacity<2)fail('El formato familiar necesita al menos dos plazas.')
  if(prev&&family(prev)!==(familyExtra!==undefined)&&s.bookings.some(b=>b.sessionId===prev.id))fail('No cambies el formato de tarifa de una convocatoria con inscripciones.')
  if(prev&&prev.experienceId!==e.id&&s.bookings.some(b=>b.sessionId===prev.id))fail('No cambies la experiencia de una convocatoria con inscripciones.')
  if(prev&&capacity<occupied(s,prev.id,now))fail('El aforo no puede ser menor que las plazas ocupadas.')
  const status=txt(d.status,12) as Session['status']
  if(!['draft','open','finished','cancelled'].includes(status))fail('Estado incorrecto.')
  if(prev&&status==='cancelled'&&s.bookings.some(b=>b.sessionId===prev.id&&['confirmed','attended','pending'].includes(b.status)))fail('Gestiona las inscripciones antes de cancelar esta convocatoria.')
  const c:Session={id:prev?.id||fresh(),experienceId:e.id,date:date(d.date),time:time(d.time),capacity,price,familyExtra,status,costPerPerson:num(d.costPerPerson,0,100000),fixedCost:num(d.fixedCost,0,1000000)}
  if(prev)Object.assign(prev,c);else s.sessions.push(c);break}
 case 'book':{
  const c=findSession(d.sessionId);if(!upcoming(c,now)||c.status!=='open'||!exp(c.experienceId).active)fail('Esta convocatoria no está abierta.')
  const familyUnits=family(c)?num(d.familyUnits,1,6):undefined,extraChildren=family(c)?num(d.extraChildren,0,10):undefined
  const people=family(c)?num(2*familyUnits!+extraChildren!,2,Math.min(c.capacity,12)):num(d.people,1,Math.min(c.capacity,12)),phone=txt(d.phone,25,7)
  if(!/^\+?[0-9 ()-]{7,25}$/.test(phone)||phone.replace(/\D/g,'').length<7)fail('Teléfono incorrecto.')
  const email=txt(d.email,150);if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail('Correo incorrecto.')
  const name=txt(d.name,100,2)
  if(s.bookings.some(b=>b.sessionId===c.id&&b.phone.replace(/\D/g,'')===phone.replace(/\D/g,'')&&b.status!=='cancelled'))fail('Ya hay una inscripción para ese teléfono y fecha.')
  const status:Booking['status']=d.waitOnly!==true&&Math.max(0,c.capacity-occupied(s,c.id,now))>=people?'pending':'waitlist'
  s.bookings.push({id:fresh(),sessionId:c.id,name,phone,email,people,price:c.price,total:quote(c,familyUnits??people,extraChildren??0),familyUnits,extraChildren,status,created:new Date(now).toISOString(),expires:status==='pending'?new Date(now+86400000).toISOString():'',marketing:bool(d.marketing),offer:'',token:'',referral:txt(d.referral||'',80)});break}
 case 'booking':{
  const b=findBooking(d.id),c=findSession(b.sessionId),status=txt(d.status,20) as Booking['status']
  if(status==='confirmed'&&['pending','waitlist'].includes(b.status)){
   if(c.status!=='open'||Math.max(0,c.capacity-occupied(s,c.id,now))+(b.status==='pending'?b.people:0)<b.people||d.paid!==true)fail('No hay plazas disponibles o falta confirmar el pago de prueba.')
   b.status='confirmed';b.expires='';b.offer=''
  }else if(['attended','absent'].includes(status)&&b.status==='confirmed'){b.status=status;b.token=status==='attended'?fresh():''}
  else if(status==='cancelled'&&['pending','waitlist','confirmed'].includes(b.status)){b.status=status;b.expires='';b.offer=''}
  else fail('Transición no permitida.')
  break}
 case 'inviteWaiting':{
  const target=findSession(d.target),groups=waitingGroups(s,findSession(d.source),target,now)
  if(!groups.length)fail('No hay grupos disponibles para esta fecha.')
  for(const b of groups)b.offer=target.id
  break}
 case 'offer':{
  const b=findBooking(d.id),c=findSession(d.target),orig=findSession(b.sessionId)
  if(!['waitlist','pending','confirmed'].includes(b.status)||!upcoming(c,now)||!exp(c.experienceId).active||c.id===orig.id||c.experienceId!==orig.experienceId||c.status!=='open'||Math.max(0,c.capacity-occupied(s,c.id,now))<b.people)fail('Selecciona otra convocatoria abierta con plazas suficientes.')
  if(family(c)!==(b.familyUnits!==undefined))fail('La nueva fecha debe tener el mismo formato de tarifa.');if(b.status==='confirmed'&&quote(c,b.familyUnits??b.people,b.extraChildren??0)!==bookingTotal(b))fail('Para trasladar una inscripción pagada, el importe debe coincidir.')
  b.offer=c.id;break}
 case 'accept':{
  const b=findBooking(d.id);if(!b.offer||!['waitlist','pending','confirmed'].includes(b.status))fail('No existe una propuesta activa.')
  if(d.accept!==true){b.offer='';break}
  const c=findSession(b.offer);if(!upcoming(c,now)||!exp(c.experienceId).active||c.status!=='open'||Math.max(0,c.capacity-occupied(s,c.id,now))<b.people)fail('Ya no quedan plazas en la nueva convocatoria.')
  if(family(c)!==(b.familyUnits!==undefined))fail('La nueva fecha debe tener el mismo formato de tarifa.');if(b.status==='confirmed'&&quote(c,b.familyUnits??b.people,b.extraChildren??0)!==bookingTotal(b))fail('Ha cambiado el precio; revisa la propuesta.')
  if(s.bookings.some(other=>other.id!==b.id&&other.sessionId===c.id&&other.status!=='cancelled'&&other.phone.replace(/\D/g,'')===b.phone.replace(/\D/g,'')))fail('Ya hay una inscripción para ese teléfono en la nueva fecha.');
  b.sessionId=c.id;b.offer='';if(b.status!=='confirmed'){b.status='pending';b.price=c.price;b.total=quote(c,b.familyUnits??b.people,b.extraChildren??0);b.expires=new Date(now+86400000).toISOString()}break}
 case 'review':{
  const b=s.bookings.find(b=>b.token===id(d.token)&&b.status==='attended')||fail('Enlace de valoración no válido o ya utilizado.')
  if(s.reviews.some(r=>r.bookingId===b.id))fail('Ya se ha enviado una opinión.')
  const c=findSession(b.sessionId)
  if(c.status!=='finished')fail('Finaliza primero la convocatoria.')
  if(!Array.isArray(d.scores)||d.scores.length!==5)fail('Valora los cinco apartados.')
  const scores=(d.scores as unknown[]).map(v=>num(v,1,5))
  const review:Review={id:fresh(),bookingId:b.id,experienceId:c.experienceId,name:b.name.split(/\s+/)[0],rating:scores[0],scores,comment:txt(d.comment,1000),suggestion:txt(d.suggestion,1000),interest:txt(d.interest,300),public:bool(d.consent),created:new Date(now).toISOString()}
  s.reviews.push(review);b.token='';break}
 case 'reviewVisibility':{const r=s.reviews.find(r=>r.id===id(d.id))||fail('Opinión no encontrada.');if(d.visible!==false)fail('Solo se permite ocultar una opinión.');r.public=false;break}
 case 'gallery':{const item={id:d.id?id(d.id):fresh(),image:img(d.image),caption:txt(d.caption,100,1)};const prev=s.gallery.find(g=>g.id===item.id);if(prev)Object.assign(prev,item);else s.gallery.push(item);break}
 case 'removeGallery':s.gallery=s.gallery.filter(g=>g.id!==id(d.id));break
 case 'reset':if(d.confirm!=='RESTABLECER DEMO')fail('Confirma el restablecimiento.');return structuredClone(initial)
 default:fail('Acción no válida.')
 }
 return s
}

