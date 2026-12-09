export const NAVIDAD_LAST_DAY='2027-01-06'
export const NAVIDAD_ADVANCE_DAYS=7
export const canaryDate=(now=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Atlantic/Canary',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)
export const isNavidadCampaignOpen=(day=canaryDate())=>day<=NAVIDAD_LAST_DAY
export function earliestNavidadPickup(day=canaryDate()){
 const date=new Date(day+'T12:00:00Z')
 date.setUTCDate(date.getUTCDate()+NAVIDAD_ADVANCE_DAYS)
 return date.toISOString().slice(0,10)
}
export function isNavidadPickupAllowed(date:string,day=canaryDate()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false
 const parsed=new Date(date+'T12:00:00Z')
 return !Number.isNaN(parsed.getTime())&&parsed.toISOString().slice(0,10)===date&&isNavidadCampaignOpen(day)&&date>=earliestNavidadPickup(day)&&date<=NAVIDAD_LAST_DAY
}
