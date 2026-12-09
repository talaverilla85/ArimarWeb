import {categories} from './navidadTypes'
export type ProductionLine={product_id:string;category:string;name:string;unit:string;quantity_kind:'KG'|'UNIT';quantity:number}
export type ProductionOrder={pickup_date:string;status:string;items:ProductionLine[]}
export function weightRange(unit:string):[number,number]|null{
 const m=unit.match(/(?:^|\s)(\d+(?:[.,]\d+)?)\s*(?:[–—-]\s*(\d+(?:[.,]\d+)?)\s*)?(kg|g)\b/i)
 if(!m)return null
 const a=Number(m[1].replace(',','.')),b=m[2]?Number(m[2].replace(',','.')):a,scale=m[3].toLowerCase()==='g'?0.001:1
 return a>0&&b>=a?[a*scale,b*scale]:null
}
export function productionRows(orders:ProductionOrder[],date:string=''){
 const rows=new Map<string,ProductionLine&{ready:number;days:Record<string,number>;minKg:number|null;maxKg:number|null}>()
 for(const o of orders){
  if(!['CONFIRMED','READY','COLLECTED'].includes(o.status)||(date&&o.pickup_date!==date))continue
  for(const i of o.items){
   const key=JSON.stringify([i.product_id,i.unit,i.quantity_kind])
   const r=rows.get(key)||{...i,quantity:0,ready:0,days:{},minKg:null,maxKg:null}
   const q=Number(i.quantity)
   r.quantity+=q;r.days[o.pickup_date]=(r.days[o.pickup_date]||0)+q
   if(o.status!=='CONFIRMED')r.ready+=q
   const w=i.quantity_kind==='KG'?[1,1]:weightRange(i.unit)
   if(w){r.minKg=r.quantity*w[0];r.maxKg=r.quantity*w[1]}
   rows.set(key,r)
  }
 }
 return [...rows.values()].sort((a,b)=>categories.findIndex(c=>c.id===a.category)-categories.findIndex(c=>c.id===b.category)||a.name.localeCompare(b.name,'es'))
}
