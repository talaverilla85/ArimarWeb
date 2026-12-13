export type Experience={id:string,title:string,theme:string,subtitle:string,description:string,menu:string[],image:string,duration:number,recipeUrl:string,active:boolean}
export type Session={id:string,experienceId:string,date:string,time:string,capacity:number,price:number,familyExtra?:number,status:'draft'|'open'|'finished'|'cancelled',costPerPerson:number,fixedCost:number}
export type Booking={id:string,sessionId:string,name:string,phone:string,email:string,people:number,price:number,total?:number,familyUnits?:number,extraChildren?:number,status:'pending'|'confirmed'|'waitlist'|'attended'|'absent'|'cancelled',created:string,expires:string,marketing:boolean,whatsappAt?:string,payToken?:string,offer:string,token:string,referral:string}
export type Review={id:string,bookingId:string,experienceId:string,name:string,rating:number,scores:number[],comment:string,suggestion:string,interest:string,public:boolean,created:string}
export type Gallery={id:string,image:string,caption:string}
export type Mail={reminderKey?:string,bookingId:string,created:string,subject:string,body:string,payToken?:string}
export type Campaign={created:string,text:string,count:number}
export type State={mail?:Mail[],campaigns?:Campaign[],experiences:Experience[],sessions:Session[],bookings:Booking[],reviews:Review[],gallery:Gallery[]}
export const photo=(name:string)=>'/images/experiencias/'+name+'.jpg'
export const initial:State={
 experiences:[
 {id:'mexico',title:'México, a fuego lento',theme:'Sabores del mundo',subtitle:'Maíz, lima, chile y mucho sabor.',description:'Una escapada gastronómica sin salir de Arinaga. Preparamos cinco elaboraciones naturalmente sin gluten, compartimos la mesa y descubrimos el equilibrio entre picante, acidez y frescura.',menu:['Tortillas de maíz hechas a mano','Tacos de cochinita pibil','Guacamole con totopos','Salsa tatemada de tomate y chile','Arroz con leche y canela'],image:photo('mexico'),duration:180,recipeUrl:'',active:true},
 {id:'dulces',title:'Dulces navideños en familia',theme:'Pequeños chefs',subtitle:'Pequeñas manos, grandes recuerdos.',description:'Una tarde para amasar, decorar y compartir. Prepararemos dulces sin gluten y disfrutaremos de chocolate caliente. Propuesta de muestra, no convocatoria real.',menu:['Galletas de mantequilla decoradas','Mazapán artesanal','Polvorones de gofio de millo'],image:photo('navidad'),duration:180,recipeUrl:'',active:true},
 {id:'tapas',title:'Cinco bocados, mil historias',theme:'Tapas gourmet',subtitle:'Cocinar, emplatar y sorprender.',description:'Descubre técnicas sencillas para preparar una mesa de tapas con personalidad. Una propuesta para disfrutar juntos y llevar nuevas ideas a casa.',menu:['Papas arrugadas con mojo','Ensalada fresca de aguacate','Crema de calabaza y millo','Brochetas de pollo','Mousse de limón'],image:'/images/cocina-emplatado.webp',duration:150,recipeUrl:'',active:true}
 ],
 sessions:[
 {id:'mx-1',experienceId:'mexico',date:'2027-01-16',time:'18:00',capacity:12,price:4500,status:'open',costPerPerson:1000,fixedCost:5000},
 {id:'mx-2',experienceId:'mexico',date:'2027-01-17',time:'18:00',capacity:12,price:4500,status:'draft',costPerPerson:1000,fixedCost:5000},
 {id:'du-1',experienceId:'dulces',date:'2026-12-17',time:'18:00',capacity:12,price:6000,familyExtra:2500,status:'open',costPerPerson:800,fixedCost:3000},
 {id:'ta-1',experienceId:'tapas',date:'2027-02-06',time:'18:00',capacity:12,price:4500,status:'open',costPerPerson:1000,fixedCost:5000}],
 bookings:[],reviews:[],gallery:[{id:'g1',image:photo('hero'),caption:'Manos a la masa'},{id:'g2',image:photo('manos'),caption:'El detalle importa'},{id:'g3',image:photo('tacos'),caption:'Sabores para compartir'},{id:'g4',image:'/images/cocina-emplatado.webp',caption:'Nuestra cocina'}]
}
export const money=(c:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(c/100)
export const dateLabel=(date:string)=>new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'long',weekday:'short',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'))
export const occupied=(s:State,id:string,now=Date.now())=>s.bookings.filter(b=>b.sessionId===id&&(['confirmed','attended','absent'].includes(b.status)||(b.status==='pending'&&Date.parse(b.expires)>now))).reduce((n,b)=>n+b.people,0)
export const waiting=(s:State,id:string,now=Date.now())=>s.bookings.filter(b=>b.sessionId===id&&(b.status==='waitlist'||(b.status==='pending'&&Date.parse(b.expires)<=now))).reduce((n,b)=>n+b.people,0)
export const statuses:Record<Booking['status'],string>={pending:'Pendiente de pago',confirmed:'Confirmada',waitlist:'Lista de espera',attended:'Asistió',absent:'No asistió',cancelled:'Cancelada'}
export const available=(s:State,c:Session)=>Math.max(0,c.capacity-occupied(s,c.id))
export const family=(c:Session)=>typeof c.familyExtra==='number'
export const tariff=(c:Session)=>family(c)?'/ adulto + niño':'/ persona'
export const quote=(c:Session,units:number,children=0)=>units*c.price+(family(c)?children*(c.familyExtra||0):0)
export const bookingTotal=(b:Booking)=>b.total??b.people*b.price
export const samplePhone='600000000'
export function wa(phone:string,message:string){let p=phone.replace(/\D/g,'');if(p.length===9)p='34'+p;return 'https://wa.me/'+p+'?text='+encodeURIComponent(message)}

const localClock=new Intl.DateTimeFormat('sv-SE',{timeZone:'Atlantic/Canary',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
export const upcoming=(c:Session,now=Date.now())=>c.date+' '+c.time>localClock.format(now)
export function agenda(s:State,now=Date.now()){
 const sessions=s.sessions.filter(c=>c.status==='open'&&upcoming(c,now)&&s.experiences.some(e=>e.id===c.experienceId&&e.active))
  .sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
 return {sessions,featured:sessions.find(c=>canBook(s,c,now))}
}
export const canBook=(s:State,c:Session,now=Date.now())=>c.capacity-occupied(s,c.id,now)>=(family(c)?2:1)
export function waitingGroups(s:State,source:Session,target:Session,now=Date.now()){
 if(source.id===target.id||target.status!=='open'||!upcoming(target,now)||source.experienceId!==target.experienceId||
    !s.experiences.some(e=>e.id===target.experienceId&&e.active))return []
 let left=target.capacity-occupied(s,target.id,now)-s.bookings.reduce((n,b)=>n+(b.offer===target.id?b.people:0),0)
 const groups:Booking[]=[]
 for(const b of s.bookings){
  if(b.sessionId!==source.id||(b.status!=='waitlist'&&!(b.status==='pending'&&Date.parse(b.expires)<=now))||b.offer||family(target)!==(b.familyUnits!==undefined))continue
  if(s.bookings.some(x=>x.sessionId===target.id&&x.status!=='cancelled'&&x.phone.replace(/\D/g,'')===b.phone.replace(/\D/g,'')))continue
  if(b.people>left)break
  groups.push(b)
  left-=b.people
 }
 return groups
}
export function phoneKey(phone:string){
 const digits=phone.replace(/\D/g,'').replace(/^00/,'')
 return digits.length===9&&!phone.startsWith('+')?'34'+digits:digits
}
export function audience(s:State,segment:string,course:string){
 const contacts=new Map<string,Booking>()
 for(const b of s.bookings){
  if(!b.marketing||!b.whatsappAt||b.status==='cancelled')continue
  if(course&&s.sessions.find(c=>c.id===b.sessionId)?.experienceId!==course)continue
  if(segment==='attended'&&b.status!=='attended')continue
  if(segment==='registered'&&b.status==='waitlist')continue
  contacts.set(phoneKey(b.phone),b)
 }
 return Array.from(contacts.values())
}
export const broadcastText=(message:string)=>'AriMar Experiencias · Novedades\n\n'+message.trim()+'\n\nSi prefieres dejar de recibir novedades, responde BAJA. Tus reservas se mantienen.'

export function scheduledReminders(s:State,now=Date.now()){
 const sent=new Set(s.mail?.map(m=>m.reminderKey))
 const items:{day:string,mail:Mail}[]=[]
 const today=localClock.format(now).slice(0,10)
 for(const b of s.bookings){
  if(b.status!=='confirmed'||!b.email)continue
  const c=s.sessions.find(x=>x.id===b.sessionId)
  if(!c||c.status!=='open')continue
  const day=new Date(Date.parse(c.date+'T00:00:00Z')-86400000).toISOString().slice(0,10)
  const reminderKey=[b.id,c.id,c.date,c.time].join('|')
  if(day<today||sent.has(reminderKey))continue
  const e=s.experiences.find(x=>x.id===c.experienceId)
  if(!e)continue
  const body=[
   '¡Hola, '+b.name.trim().split(/\s+/)[0]+'!',
   '¿Tú también tienes ese cosquilleo en la barriga? En AriMar ya estamos con esos nervios buenos de la víspera. ¡Qué ganas de ponernos el delantal contigo!',
   'Mañana nos vemos en «'+e.title+'», el '+dateLabel(c.date)+' a las '+c.time+' h (hora canaria).',
   '📍 AriMar · Avenida Polizón 67, Playa de Arinaga\n'+(b.people===1?'1 plaza confirmada':b.people+' plazas confirmadas'),
   'Ven con ganas de probar, preguntar y reírte. De los ingredientes nos encargamos nosotros.',
   '¡Hasta mañana!\nEl equipo de AriMar'
  ].join('\n\n')
  items.push({day,mail:{bookingId:b.id,reminderKey,subject:'¡Mañana cocinamos juntos! 🧑‍🍳 · '+e.title,body,created:new Date(now).toISOString()}})
 }
 return items.sort((a,b)=>a.day.localeCompare(b.day))
}

export function prepareReminders(s:State,now=Date.now()){
 const today=localClock.format(now).slice(0,10)
 if(now<Date.parse(today+'T09:00:00Z'))return 0
 const due=scheduledReminders(s,now).filter(item=>item.day===today)
 for(const item of due)(s.mail??=[]).push(item.mail)
 return due.length
}
