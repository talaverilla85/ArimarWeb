import type {Product} from './navidadTypes'
export type Range={min:number;max:number}
export type MenuLine={product:Product;quantity:number}
export const isWeight=(p:Product)=>p.category==='guarniciones'&&p.unit.trim().toLowerCase()==='1 kg'
export const quantityText=(p:Product,quantity:number)=>isWeight(p)?quantity.toLocaleString('es-ES')+' kg':quantity.toLocaleString('es-ES')+' ×'
export const rangeText=(r:Range)=>r.min===r.max?String(r.min):r.min+'–'+r.max
const roundRange=(r:Range):Range=>({min:Math.floor(r.min+1e-8),max:Math.floor(r.max+1e-8)})
// Ración festiva para principales de 200 g por ración de catálogo.
const festiveGrams=220
export function estimateMenu(lines:MenuLine[]){
 const main:Range={min:0,max:0}
 let adjustedGrams=0,hasPata=false
 for(const {product:p,quantity:q} of lines){
  if(q<=0||(p.category!=='principales'&&p.category!=='asados'))continue
  if(p.booking_kind==='pata')hasPata=true
  if(p.portions_min===null||p.portions_max===null)continue
  const grams=Number(p.unit.trim().match(/^(\d+)\s*g(?:\s+aprox\.?)?$/i)?.[1])
  if(p.category==='principales'&&/\bsolomillo\b/i.test(p.name)&&p.portions_min===p.portions_max&&grams===200*p.portions_max){
   adjustedGrams+=grams*q
  }else{
   main.min+=p.portions_min*q
   main.max+=p.portions_max*q
  }
 }
 const servings=Math.round(adjustedGrams/festiveGrams)
 const base=roundRange({min:main.min+servings,max:main.max+servings})
 const note=adjustedGrams>0?'Calculamos unos '+festiveGrams+' g de solomillo por persona.':''
 return {base,hasPata,note}
}

