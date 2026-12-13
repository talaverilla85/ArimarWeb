export type Entry={id:string,name:string,phone:string,email:string,adults:number,kids:number,created:number,manual:boolean,status:'request'|'confirmed'|'cancelled',attendance?:'present'|'absent'}
export type Register={entries:Entry[],capacity:number,paused:boolean}
export const start=Date.parse('2026-12-17T18:00:00Z')
export const persons=(e:Entry)=>e.adults+e.kids
export function totals(s:Register){
 const confirmed=s.entries.filter(e=>e.status==='confirmed').reduce((n,e)=>n+persons(e),0)
 let free=s.capacity-confirmed,blocked=false
 const waiting=new Set<string>()
 for(const e of s.entries)if(e.status==='request'){
  if(blocked||persons(e)>free){blocked=true;waiting.add(e.id)}
  else free-=persons(e)
 }
 return {confirmed,free:blocked?0:free,waiting}
}
export const link='https://arimarfoodlab.es/taller-navidad'
