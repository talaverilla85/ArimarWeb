import type {Product} from './navidadTypes'
export type Range={min:number;max:number}
export type MenuLine={product:Product;quantity:number}
export const isWeight=(p:Product)=>p.category==='guarniciones'&&p.unit.trim().toLowerCase()==='1 kg'
export const quantityText=(p:Product,quantity:number)=>isWeight(p)?quantity.toLocaleString('es-ES')+' kg':quantity.toLocaleString('es-ES')+' ×'
export const rangeText=(r:Range)=>r.min===r.max?String(r.min):r.min+'–'+r.max
const roundRange=(r:Range):Range=>({min:Math.floor(r.min+1e-8),max:Math.floor(r.max+1e-8)})
// Weight-based extras share one pool: only each completed 500 g adds a diner.
export function extraWeightGrams(p:Pick<Product,'category'|'unit'>):number {
 if(!['entrantes','pates','guarniciones'].includes(p.category))return 0
 const match=p.unit.trim().toLowerCase().match(/^([0-9]+(?:[.,][0-9]+)?)\s*(g|kg)\b/)
 if(!match)return 0
 return Number(match[1].replace(',','.'))*(match[2]==='kg'?1000:1)
}
export function estimateMenu(lines:MenuLine[]){
 const main:Range={min:0,max:0}
 let extraGrams=0,salads=0,hasPata=false
 for(const {product:p,quantity:q} of lines){
  if(q<=0||p.category==='salsas')continue
  if(p.booking_kind==='pata')hasPata=true
  if(p.category==='ensaladas'){salads+=q;continue}
  if(p.category==='principales'||p.category==='asados'){
   if(p.portions_min!==null&&p.portions_max!==null){main.min+=p.portions_min*q;main.max+=p.portions_max*q}
   continue
  }
  extraGrams+=extraWeightGrams(p)*q
 }
 const mainRange=roundRange(main)
 const extras=Math.floor(extraGrams/500+1e-8)
 const base={min:mainRange.min+extras+salads,max:mainRange.max+extras+salads}
 return {main:mainRange,extraGrams,extras,salads,hasPata,base}
}
