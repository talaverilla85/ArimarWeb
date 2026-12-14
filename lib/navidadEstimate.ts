import type {Product} from './navidadTypes'
export type Range={min:number;max:number}
export type MenuLine={product:Product;quantity:number}
export const isWeight=(p:Product)=>p.category==='guarniciones'&&p.unit.trim().toLowerCase()==='1 kg'
export const quantityText=(p:Product,quantity:number)=>isWeight(p)?quantity.toLocaleString('es-ES')+' kg':quantity.toLocaleString('es-ES')+' ×'
export const rangeText=(r:Range)=>r.min===r.max?String(r.min):r.min+'–'+r.max
const roundRange=(r:Range):Range=>({min:Math.floor(r.min+1e-8),max:Math.floor(r.max+1e-8)})
export function estimateMenu(lines:MenuLine[]){
 const main:Range={min:0,max:0}
 let hasPata=false,fillets=0
 for(const {product:p,quantity:q} of lines){
  if(q<=0||(p.category!=='principales'&&p.category!=='asados'))continue
  if(p.booking_kind==='pata')hasPata=true
  if(p.portions_min===null||p.portions_max===null)continue
  main.min+=p.portions_min*q
  main.max+=p.portions_max*q
  if(p.portions_min===1&&p.portions_max===2&&/solomillo/i.test(p.name))fillets+=q
 }
 const note=fillets>0?'Solomillo: 1 persona por pieza como plato único o 2 con entrantes y ensaladas.':''
 return {base:roundRange(main),hasPata,note}
}
