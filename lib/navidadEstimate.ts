import type {Product} from './navidadTypes'
export type Range={min:number;max:number}
export type MenuLine={product:Product;quantity:number}
export const isWeight=(p:Product)=>p.category==='guarniciones'&&p.unit.trim().toLowerCase()==='1 kg'
export const quantityText=(p:Product,quantity:number)=>isWeight(p)?quantity.toLocaleString('es-ES')+' kg':quantity.toLocaleString('es-ES')+' ×'
export const rangeText=(r:Range)=>r.min===r.max?String(r.min):r.min+'–'+r.max
const roundRange=(r:Range):Range=>({min:Math.floor(r.min+1e-8),max:Math.floor(r.max+1e-8)})
export function estimateMenu(lines:MenuLine[]){
 const main:Range={min:0,max:0},starter:Range={min:0,max:0},sides:Range={min:0,max:0}
 let sideKg=0,hasPata=false
 for(const {product:p,quantity:q} of lines){
  if(q<=0||p.category==='salsas')continue
  if(p.booking_kind==='pata')hasPata=true
  if(isWeight(p)){sideKg+=q;continue}
  if(p.portions_min===null||p.portions_max===null)continue
  const into=p.category==='principales'||p.category==='asados'?main:p.category==='guarniciones'?sides:starter
  into.min+=p.portions_min*q;into.max+=p.portions_max*q
 }
 sides.min+=sideKg*1000/300;sides.max+=sideKg*1000/300
 const mainRange=roundRange(main),starterRange=roundRange(starter),sideRange={min:Math.round(sides.min),max:Math.round(sides.max)}
 const base=mainRange.max>0?mainRange:starterRange.max>0?starterRange:sideRange
 const basis=mainRange.max>0?'principales':starterRange.max>0?'entrantes':'guarniciones'
 return {main:mainRange,starter:starterRange,sides:sideRange,sideKg,hasPata,base,basis}
}
