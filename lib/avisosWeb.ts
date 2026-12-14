export const destinations:Record<string,string>={
 '/experiencias':'AriMar Experiencias','/encargos':'Encargos','/navidad':'Carta de Navidad',
 '/pata-asada-gran-canaria':'Pata asada','/carta':'Carta','/hoy':'Pedir en Qamarero','/contacto':'Ubicación y contacto',
 '/sin-gluten-gran-canaria':'100 % sin gluten','/nuestra-cocina':'Nuestra cocina','/valores':'Valores','/preguntas-frecuentes':'Preguntas frecuentes'
}
export type Notice={label:string,href:string,from:string,until:string}
export type Plan={automatic:boolean,notices:Notice[]}
export type Banner=Pick<Notice,'label'|'href'>
const format=new Intl.DateTimeFormat('sv-SE',{timeZone:'Atlantic/Canary',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
export const canaryTime=(now=Date.now())=>format.format(now).replace(' ','T')
const dateOK=(v:string)=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/.test(v)&&Number.isFinite(Date.parse(v+'Z'))&&new Date(v+'Z').toISOString().slice(0,16)===v
export function validatePlan(d:Partial<Plan>):Plan{
 if(typeof d.automatic!=='boolean'||!Array.isArray(d.notices)||d.notices.length>20)throw Error('Puedes programar hasta 20 avisos.')
 const notices=d.notices.map(n=>{
  if(!n||typeof n.label!=='string'||!n.label.trim()||n.label.length>85||typeof n.href!=='string'||!Object.prototype.hasOwnProperty.call(destinations,n.href))throw Error('Revisa el texto y el destino del aviso.')
  if(!dateOK(n.from)||!dateOK(n.until)||n.from>=n.until)throw Error('Elige un inicio y un final posterior.')
  return {label:n.label.trim(),href:n.href,from:n.from,until:n.until}
 }).sort((a,b)=>a.from.localeCompare(b.from))
 if(notices.some((n,i)=>i>0&&n.from<notices[i-1].until))throw Error('Hay dos avisos que coinciden en el tiempo. Ajusta las fechas.')
 return {automatic:d.automatic,notices}
}
export function scheduledBanner(plan:Plan,now=Date.now()):Banner|null{
 const local=canaryTime(now)
 const item=plan.notices.find(n=>n.from<=local&&local<n.until)
 return item?{label:item.label,href:item.href}:null
}
