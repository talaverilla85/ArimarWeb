export type Entry={id:string,name:string,phone:string,email:string,adults:number,kids:number,created:number,manual:boolean,status:'request'|'confirmed'|'cancelled',attendance?:'present'|'absent'|'partial',arrived?:number,standby?:boolean,operator?:string}
export type Register={entries:Entry[],capacity:number,paused:boolean}
export const start=Date.parse('2026-12-17T18:00:00Z')
export const persons=(e:Entry)=>e.adults+e.kids
export function totals(s:Register){
 const confirmed=s.entries.filter(e=>e.status==='confirmed').reduce((n,e)=>n+persons(e),0)
 let free=s.capacity-confirmed,blocked=false
 const waiting=new Set<string>()
 for(const e of s.entries)if(e.status==='request'){
  if(e.standby){waiting.add(e.id);continue}
  if(blocked||persons(e)>free){blocked=true;waiting.add(e.id)}
  else free-=persons(e)
 }
 return {confirmed,free:blocked?0:free,waiting}
}
export const link='https://arimarfoodlab.es/taller-navidad'

export type Workshop={title:string,date:string,time:string,duration:number,description:string,menu:string[],image:string,price:number,familyExtra?:number}
export type RealSummary={id:string,title:string,date:string,time:string,capacity:number,confirmed:number,requests:number,waiting:number,closed:boolean}
export const christmasKey='dulces-2026-12-17'
export const workshopUrl=(id:string)=>id===christmasKey?link:'https://arimarfoodlab.es/experiencias/'+id
export const managementUrl=(id:string)=>id===christmasKey?'/admin/taller-navidad':'/admin/experiencias/reales?id='+id
export const euro=(n:number)=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:2}).format(n/100)+' €'
export const workshopDate=(d:string)=>new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00Z'))
const clock=new Intl.DateTimeFormat('sv-SE',{timeZone:'Atlantic/Canary',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
export const started=(w:Workshop|undefined,now:number)=>w?w.date+' '+w.time<=clock.format(now):now>=start

export const christmas:Workshop={
 title:'Dulces navideños en familia',date:'2026-12-17',time:'18:00',duration:180,
 image:'/images/experiencias/navidad.jpg',price:6000,familyExtra:2500,
 description:'Una tarde para amasar en familia, decorar galletas y preparar los dulces de Navidad.',
 menu:['Galletas de mantequilla decoradas','Mazapán artesanal','Polvorones de gofio de millo']
}

export function phase(w:Workshop|undefined,now:number){
 const event=w??christmas
 if(!started(event,now))return 'upcoming'
 return started(event,now-event.duration*60000)?'finished':'ongoing'
}
export const askForDate=(title:string)=>'https://wa.me/34614881678?text='+encodeURIComponent('¡Hola, AriMar! Me interesa el taller «'+title+'». ¿Tenéis prevista otra fecha?')

export function arrived(e:Entry){
 return e.attendance==='present'?persons(e):e.attendance==='partial'?e.arrived||0:0
}
export function changeEntry(s:Register,e:Entry,action:string,qty:unknown,operator:string){
 if(e.status==='cancelled')return 'Esta inscripción está cancelada.'
 if(action==='cancel')e.status='cancelled'
 else if(action==='confirm'&&e.status==='request'){
  if(totals(s).confirmed+persons(e)>s.capacity)return 'No hay plazas para todo el grupo.'
  e.status='confirmed';delete e.standby
 }else if(action==='standby'&&e.status==='request')e.standby=true
 else if(action==='release'&&e.status==='request'&&e.standby)delete e.standby
 else if(e.status==='confirmed'){
  if(action==='partial'){
   if(typeof qty!=='number'||!Number.isInteger(qty)||qty<1||qty>=persons(e))return 'Revisa el número de asistentes.'
   e.attendance='partial';e.arrived=qty
  }else if(action==='present'||action==='absent'||action==='reset'){
   delete e.arrived
   if(action==='reset')delete e.attendance
   else e.attendance=action
  }else return 'Revisa la operación.'
 }else return 'Revisa la operación.'
 e.operator=operator
 return ''
}
