export const NAVIDAD_LAST_DAY='2027-01-06'
export const NAVIDAD_ADVANCE_DAYS=7
// Plazo público especial para solicitar menús. Canarias está en UTC en diciembre.
// Esta fecha límite NO afecta a los encargos internos de administración o mostrador.
export const NAVIDAD_MENU_CUTOFF_LOCAL='2026-12-28T16:00'
export const NAVIDAD_MENU_CUTOFF=Date.parse('2026-12-28T16:00:00Z')
export const isNavidadMenuOpen=(now=Date.now())=>now<NAVIDAD_MENU_CUTOFF
export const canaryDate=(now=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Atlantic/Canary',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)
export const isNavidadCampaignOpen=(day=canaryDate())=>day<=NAVIDAD_LAST_DAY
export function earliestNavidadPickup(day=canaryDate()){
 const date=new Date(day+'T12:00:00Z')
 date.setUTCDate(date.getUTCDate()+NAVIDAD_ADVANCE_DAYS)
 return date.toISOString().slice(0,10)
}
// En diciembre Canarias está en UTC. El cierre es exclusivo a las 17:00.
export const CHRISTMAS_CUTOFF=Date.parse('2026-12-20T17:00:00Z')
export const christmasExtension=(now=Date.now())=>now>=Date.parse('2026-12-18T00:00:00Z')&&now<CHRISTMAS_CUTOFF
export function isCounterPickupAllowed(date:string,day=canaryDate()){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false
 const parsed=new Date(date+'T12:00:00Z')
 return !Number.isNaN(parsed.getTime())&&parsed.toISOString().slice(0,10)===date&&isNavidadCampaignOpen(day)&&date>=day&&date<=NAVIDAD_LAST_DAY
}

export function isNavidadPickupAllowed(date:string,day=canaryDate(),now=Date.now(),cutoffLocal?:string){
 // La web pública respeta el cierre del 28/12 a las 16:00 y, si existe,
 // también el cierre específico configurado para esa fecha en administración.
 // En diciembre y enero la hora de Canarias coincide con UTC.
 const cutoff=cutoffLocal?Date.parse(cutoffLocal+':00Z'):NAVIDAD_MENU_CUTOFF
 return isCounterPickupAllowed(date,day)&&isNavidadMenuOpen(now)&&
  Number.isFinite(cutoff)&&now<cutoff
}
