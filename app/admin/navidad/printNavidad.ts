import {categories,dateLabel,money,statusLabel,paymentLabel,type Order} from '@/lib/navidadTypes'
import {productionRows,type ProductionOrder} from '@/lib/navidadProduction'

type CounterPrint=Omit<ProductionOrder,'items'> & {
 pata_ref?:string;pata_qty?:number;pata_paid?:number;pata_status?:string;pata_date?:string;
 reference:string;slot:string;name:string;phone:string;notes:string;operator:string
 total_cents:number;deposit_cents:number;balance_cents:number;payment_method:string
 settlement_cents:number|null;settlement_method:string|null
 items:Array<ProductionOrder['items'][number]&{price_cents:number;line_cents:number}>
}
const number=(n:number)=>Number(n).toLocaleString('es-ES',{maximumFractionDigits:2})
const day=(d:string)=>dateLabel(d)+' de '+d.slice(0,4)
const css=`
@page{size:A4 portrait;margin:13mm}
*{box-sizing:border-box}body{margin:0 auto;max-width:184mm;color:#162727;font:10pt/1.36 Arial,sans-serif}
header,footer,nav{display:flex;justify-content:space-between;align-items:center;gap:12px}
header{border-bottom:2px solid #185f60;padding:6px 0;color:#15595a;font-weight:bold}
header b{font-size:16pt}h1{font-size:19pt;line-height:1.15;margin:15px 0 6px}
p{margin:5px 0;white-space:pre-wrap;overflow-wrap:anywhere}
table{width:100%;border-collapse:collapse;table-layout:fixed;margin:14px 0}
th,td{font-size:9.5pt;padding:6px 4px;vertical-align:top;overflow-wrap:anywhere;text-align:right;border-bottom:1px solid #aebebe}
th{border-top:1.5px solid #165c5d;border-bottom:1.5px solid #165c5d;color:#124849}
td:first-child,th:first-child{text-align:left;width:31%;font-weight:bold}
td:nth-child(2),th:nth-child(2){text-align:left;width:19%}
tr,footer,.box{break-inside:avoid}thead{display:table-header-group}
.box{border:1px solid #90abaa;border-left:4px solid #165c5d;padding:7px 10px;margin:12px 0}
.box p:last-child{font-weight:bold;font-size:11pt}
footer{font-size:8pt;border-top:1px solid #90abaa;margin-top:18px;padding-top:6px}
nav{padding:10px;font-size:9pt;background:#edf6f6}button{background:#15595a;border:0;border-radius:6px;padding:12px;color:white;font-weight:bold}
@media screen{body{padding:12px}section{margin-bottom:40px}}
@media print{nav{display:none}section+section{break-before:page}body{color:black}}
`
type Sheet={title:string;subtitle:string;info:string[];headers:string[];rows:string[][];summary:string[];foot:string}
function printSheets(filename:string,sheets:Sheet[]){
 if(!sheets.length)return
 const win=window.open('','_blank')
 if(!win){window.alert('Permite abrir la vista de impresión en otra pestaña y vuelve a intentarlo.');return}
 win.opener=null
 const doc=win.document
 doc.title=filename
 function el(root:HTMLElement,tag:string,value=''){
  const node=doc.createElement(tag)
  node.textContent=value
  root.appendChild(node)
  return node
 }
 el(doc.head,'style',css)
 const nav=el(doc.body,'nav')
 el(nav,'span','Para descargar el documento, elige «Guardar como PDF» al imprimir.')
 el(nav,'button','Imprimir / PDF').onclick=()=>win.print()
 const stamp=new Date().toLocaleString('es-ES',{timeZone:'Atlantic/Canary',dateStyle:'short',timeStyle:'short'})
 for(const s of sheets){
  const page=el(doc.body,'section'),header=el(page,'header')
  el(header,'b','AriMar');el(header,'span','NAVIDAD 2026  /  '+s.subtitle)
  el(page,'h1',s.title)
  s.info.forEach(line=>el(page,'p',line))
  const table=el(page,'table'),head=el(el(table,'thead'),'tr'),body=el(table,'tbody')
  s.headers.forEach(h=>el(head,'th',h))
  for(const row of s.rows){
   const tr=el(body,'tr')
   row.forEach(cell=>el(tr,'td',cell))
  }
  const box=el(page,'div');box.className='box'
  s.summary.forEach(line=>el(box,'p',line))
  const footer=el(page,'footer')
  el(footer,'span',s.foot);el(footer,'span',stamp)
 }
 win.focus()
 win.setTimeout(()=>{if(!win.closed)win.print()},180)
}

export function printOrder(o:CounterPrint|Order){
 const counter='pickup_date' in o
 const date=counter?o.pickup_date:o.date
 const status=!counter&&o.expired?'EXPIRED':o.status
 const info=[day(date)+' · '+o.slot+' h · '+(statusLabel[status]||status),o.name+' · '+o.phone]
 if(counter)info.push('Atendido por '+o.operator)
 if(o.notes)info.push('Observaciones — '+o.notes)
 const summary=['Total del menú   '+money(o.total_cents)]
 if(counter){
  summary.push('Anticipo ('+(paymentLabel[o.payment_method]||o.payment_method)+')   '+money(o.deposit_cents))
  if(o.pata_ref){
   const paid=Number(o.pata_paid??0)
   summary.push(o.pata_qty+' × Pata asada · '+o.pata_ref+' · '+(o.pata_date?day(o.pata_date):'')+(o.pata_status==='MANUAL_CONFIRMED'?' · Abonada al 100 % '+money(paid):' · Anulada'))
   if(o.pata_status==='MANUAL_CONFIRMED'&&status!=='CANCELLED')summary.push('Total menú y pata '+money(o.total_cents+paid)+' · Cobrado al reservar '+money(o.deposit_cents+paid))
  }
  if(status==='CANCELLED')summary.push('ANULADO · Revisar devolución del anticipo')
  else if(status==='COLLECTED'){
   const settled=o.settlement_cents??0
   summary.push((settled<0?'Devuelto':'Liquidado')+'   '+money(Math.abs(settled))+' · Pendiente 0,00 €')
  }else summary.push((o.balance_cents<0?'A devolver':'Pendiente de cobro')+'   '+money(Math.abs(o.balance_cents)))
 }else summary.push(paymentLabel[o.payment]||o.payment)
 printSheets('AriMar-Pedido-'+o.reference,[{
  title:'Pedido '+o.reference,subtitle:(statusLabel[status]||status).toUpperCase(),info,
  headers:['Elaboración','Formato','Cantidad','Precio','Importe'],
  rows:o.items.map(i=>[i.name,i.unit,number(i.quantity)+('quantity_kind' in i&&i.quantity_kind==='KG'?' kg':' ud.'),money(i.price_cents),money('line_cents' in i?Number(i.line_cents):Math.round(i.price_cents*i.quantity))]),
  summary,foot:'Documento interno · No sustituye a la factura.'
 }])
}

export function printProduction(orders:ProductionOrder[],dates:string[]){
 const sheets:Sheet[]=[]
 for(const date of dates){
  const rows=productionRows(orders,date)
  if(!rows.length)continue
  const qty=(n:number,kind:string)=>number(n)+(kind==='KG'?' kg':' ud.')
  const missing=rows.filter(r=>r.minKg===null).length
  const low=rows.reduce((n,r)=>n+(r.minKg??0),0),high=rows.reduce((n,r)=>n+(r.maxKg??0),0)
  sheets.push({
   title:date?'Recogida · '+day(date):'Totales de toda la campaña',subtitle:'PRODUCCIÓN',
   info:['Confirmados, preparados y recogidos. Se excluyen anulados y pata asada.'],
   headers:['Elaboración','Formato','Total','Listo o retirado','Por preparar','Peso aprox.'],
   rows:rows.map(r=>[(categories.find(c=>c.id===r.category)?.name||r.category)+' · '+r.name,r.unit,qty(r.quantity,r.quantity_kind),qty(r.ready,r.quantity_kind),qty(r.quantity-r.ready,r.quantity_kind),r.minKg===null?'—':number(r.minKg)+(r.maxKg!==null&&r.maxKg!==r.minKg?'–'+number(r.maxKg):'')+' kg']),
   summary:[rows.length+' elaboraciones · '+rows.filter(r=>r.quantity>r.ready).length+' con producción pendiente',
    'Peso estimado de producto terminado   '+(missing===rows.length?'Sin datos':number(low)+(low!==high?'–'+number(high):'')+' kg')+(missing?' · Sin peso en '+missing+' líneas':'')],
   foot:'Las cantidades pendientes se calculan según el estado del pedido.'
  })
 }
 printSheets('AriMar-Produccion-'+(dates.length>1?'por-dias':dates[0]||'totales'),sheets)
}
