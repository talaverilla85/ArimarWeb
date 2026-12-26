'use client'
import {useEffect,useRef,useState,type FormEvent} from 'react'
import PataNavidad from '@/app/navidad/PataNavidad'
import Link from 'next/link'
import {categories,dateLabel,money,type Catalog,type Product} from '@/lib/navidadTypes'
import {isWeight,quantityText,estimateMenu,rangeText} from '@/lib/navidadEstimate'
import {canaryDate,isCounterPickupAllowed,NAVIDAD_LAST_DAY} from '@/lib/navidadSeason'
const input='mt-1 w-full min-h-12 rounded-xl border border-[#aabdb9] bg-[#fffdfa] px-3 py-2 text-base text-[#243d3c] focus:border-[#17666d] focus:outline-none focus:ring-2 focus:ring-[#17666d]/25'
const button='min-h-12 rounded-xl bg-[#17666d] px-4 py-3 font-bold text-white hover:bg-[#12545a] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#17666d] disabled:opacity-50'
const categoryPalette:Record<string,string>={
 todos:'counter-tone-all',entrantes:'counter-tone-peach',pates:'counter-tone-lilac',ensaladas:'counter-tone-sage',salsas:'counter-tone-yellow',principales:'counter-tone-rose',asados:'counter-tone-blue',guarniciones:'counter-tone-sand',postres:'counter-tone-lilac'
}
const slots=['13:00','13:30','14:00','14:30','15:00','15:30','16:00']
type Receipt={pata_date?:string;pata_ref?:string;pata_qty?:number;pata_paid?:number;reference:string;pickup_date:string;slot:string;name:string;phone:string;operator:string;notes:string;total_cents:number;deposit_cents:number;balance_cents:number;payment_method:string;payment_receipt:string;created_at:string;items:{product_id:string;name:string;unit:string;quantity:number;quantity_kind:string;line_cents:number}[]}
async function request(path:string,method='GET',data?:unknown){const r=await fetch(path==='admin-new'?'/api/navidad/admin/nueva':'/api/pata-asada/staff/'+path,{method,cache:'no-store',credentials:'same-origin',headers:data?{'Content-Type':'application/json'}:undefined,body:data?JSON.stringify(data):undefined});const j=await r.json();if(!r.ok)throw Error(j.error||'No se ha podido completar la operación');return j}
export default function NavidadCounter({admin=false,initialDay='',initialQty=0,onBack}:{admin?:boolean;initialDay?:string;initialQty?:number;onBack?:()=>void}={}){
 const endpoint=admin?'admin-new':'navidad'
 const [auth,setAuth]=useState<boolean|null>(null),[password,setPassword]=useState(''),[catalog,setCatalog]=useState<Catalog|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const [cart,setCart]=useState<Record<string,number>>({}),[category,setCategory]=useState('todos'),[date,setDate]=useState(isCounterPickupAllowed(initialDay)?initialDay:''),[other,setOther]=useState(false),[slot,setSlot]=useState(''),[name,setName]=useState(''),[phone,setPhone]=useState(''),[operator,setOperator]=useState(''),[notes,setNotes]=useState(''),[method,setMethod]=useState('CASH'),[received,setReceived]=useState(false),[receipt,setReceipt]=useState<Receipt|null>(null)
 const key=useRef<string|null>(null),submitting=useRef(false),printedReference=useRef<string|null>(null)
 useEffect(()=>{
  if(!receipt||printedReference.current===receipt.reference)return
  const timer=window.setTimeout(()=>{
   if(!document.getElementById('counter-ticket'))return
   printedReference.current=receipt.reference
   window.print()
  },250)
  return()=>window.clearTimeout(timer)
 },[receipt])
 const today=canaryDate(),products=catalog?.products.filter(p=>p.booking_kind!=='pata'&&p.price_cents!==null)??[]
 const selected=products.filter(p=>cart[p.id]>0).map(product=>({product,quantity:cart[product.id]}))
 const total=selected.reduce((sum,{product,quantity})=>sum+Math.round(quantity*(product.price_cents||0)),0),deposit=Math.ceil(total/2),estimate=estimateMenu(selected)
 const dateValid=isCounterPickupAllowed(date,today)
 const [pataDay,setPataDay]=useState<string|null>(null)
 const [pataQty,setPataQty]=useState(initialQty),[pataOK,setPataOK]=useState(false)
 const pataCost=pataQty*9000,due=deposit+pataCost
 const pataDate=pataDay??date
 function selectPata(n:number){
  if(n>0&&!date){setDate(pataDate);setOther(!catalog?.days.some(d=>d.date===pataDate))}
  setPataQty(n);setReceived(false)
 }
 function changePataDay(v:string){
  setPataDay(v||null);setReceived(false);if((v||date)!==pataDate)setPataOK(false)
  if(v&&(!date||!selected.length)){setDate(v);setOther(!catalog?.days.some(d=>d.date===v))}
 }
 function changeMenuDate(v:string,custom:boolean){
  if(!selected.length&&pataQty){setPataDay(null);if(v!==pataDate)setPataOK(false)}else if(!pataDay&&date!==v)setPataOK(false)
  setDate(v);setOther(custom);setReceived(false)
 }
 const firstDay=today
 const missing=[
  pataQty>0&&!pataOK&&'Comprueba el cupo de pata asada o retírala del resumen.',
  pataQty>0&&name.trim().length>100&&'El nombre admite hasta 100 caracteres para la pata.',
  !dateValid&&(firstDay>NAVIDAD_LAST_DAY?'Ya no quedan fechas dentro del plazo.':date?'Elige una fecha desde el '+dateLabel(firstDay)+'.':'Selecciona la fecha de recogida.'),
  !slot&&'Selecciona la hora de recogida.',
  !selected.length&&!pataQty&&'Añade un plato o una pata asada.',
  selected.length>40&&'Se admiten hasta 40 platos distintos.',
  name.trim().length<2&&'Escribe el nombre del cliente (mínimo 2 caracteres).',
  (!/^[+0-9 ()-]{7,30}$/.test(phone.trim())||phone.replace(/\D/g,'').length<7)&&'Revisa el teléfono (mínimo 7 cifras).',
  operator.trim().length<2&&'Escribe el nombre del empleado (mínimo 2 caracteres).',
  due>0&&!received&&'Confirma el cobro y la disponibilidad de cocina después de cobrar.'
 ].filter(Boolean)
 async function load(){try{const data:Catalog=await request(endpoint);setCatalog(data);if(initialDay&&!data.days.some(d=>d.date===initialDay))setOther(true)}catch(e){setError((e as Error).message)}}
 useEffect(()=>{if(admin){setAuth(true);return}request('session').then(d=>setAuth(Boolean(d.authenticated))).catch(()=>setAuth(false))},[])
 useEffect(()=>{if(auth)void load()},[auth])
 async function login(e:FormEvent){e.preventDefault();if(busy)return;setBusy(true);setError('');try{await request('session','POST',{password});setPassword('');setAuth(true)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}
 function quantity(p:Product,delta:number){setReceived(false);setCart(old=>({...old,[p.id]:Math.max(0,Math.min(100,(old[p.id]||0)+delta*(isWeight(p)?0.5:1)))}))}
 async function save(e:FormEvent){e.preventDefault();if(submitting.current||busy||missing.length>0)return;submitting.current=true;setBusy(true);setError('')
  try{if(!key.current)key.current=crypto.randomUUID()
   const r:Receipt=await request(endpoint,'POST',{key:key.current,date:!selected.length&&pataQty?pataDate:date,pataDate,slot,name:name.trim(),phone:phone.trim(),operator:operator.trim(),notes:notes.trim(),paymentMethod:method,received,pataQuantity:pataQty,pataCents:pataCost,receivedCents:due,totalCents:total,depositCents:deposit,items:selected.map(({product,quantity})=>({id:product.id,qty:quantity,priceCents:product.price_cents}))});setReceipt(r);window.scrollTo({top:0,behavior:'auto'})}
  catch(e){setError((e as Error).message+' Si el cobro ya se realizó, no lo repitas: reintenta con los mismos datos.')}
  finally{submitting.current=false;setBusy(false)}
 }
 function reset(){selectPata(0);setPataDay(null);key.current=null;printedReference.current=null;setReceipt(null);setCart({});setName('');setPhone('');setDate('');setSlot('');setOther(false);setNotes('');setReceived(false);setError('')}
 const back=admin?<button type="button" disabled={busy} className="min-h-12 font-bold text-primary-700" onClick={()=>{if(receipt||(!pataQty&&!selected.length&&!name&&!phone)||window.confirm('¿Salir y descartar esta cesta?'))onBack?.()}}>← Volver a reservas</button>:<Link href="/mostrador" className="inline-flex min-h-12 items-center font-bold text-primary-700">← Inicio de reservas</Link>
 if(auth===null)return <section className="mx-auto max-w-lg px-4 pt-28">Comprobando acceso…</section>
 if(!auth)return <section className="mx-auto max-w-lg px-4 pb-20 pt-28">{back}<form onSubmit={login} className="rounded-3xl border bg-white p-6"><h1 className="text-2xl font-black">Reserva Navidad</h1><p className="mt-2 text-sm text-slate-600">Usa la contraseña habitual del mostrador.</p><label className="mt-5 block font-bold">Contraseña<input className={input} type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className={button+' mt-4 w-full'} disabled={busy}>Acceder</button>{error&&<p role="alert" className="mt-3 text-rose-700">{error}</p>}</form></section>
 return <section id="nav-counter" className="mx-auto max-w-7xl px-3 pb-16 pt-24 sm:px-6 sm:pt-28">
 <style>{`@media print { body:has(#counter-ticket) *:not(:has(#counter-ticket)):not(#counter-ticket):not(#counter-ticket *) {display:none!important} body *:has(#counter-ticket){display:block!important;position:static!important;padding:0!important;margin:0!important}  @page { margin: 3mm; } html,body { background:#fff !important; color:#000 !important; margin:0 !important; padding:0 !important; } body > div:not(.relative.z-10), body > div > header, body > div > footer, #nav-counter > :not(#counter-ticket) { display:none !important; } main { min-height:0 !important; } #nav-counter { padding:0 !important; margin:0 !important; max-width:none !important; } #counter-ticket { display:block !important; width:72mm !important; max-width:72mm !important; margin:0 !important; padding:0 !important; border:0 !important; box-shadow:none !important; font-size:11px !important; line-height:1.35 !important; } #counter-ticket * { color:#000 !important; background:white !important; } #counter-ticket li { break-inside:avoid; } .ticket-actions { display:none !important; } }`}</style>
 <style>{`@media screen {
 #nav-counter {background:#f7f2ec;color:#293d39;min-height:100vh}
 #nav-counter :is(button,a,input,select,textarea):focus-visible {outline:2px solid #17666d;outline-offset:3px}
 #nav-counter .counter-date {background:#fff1e9;border-color:#e4b7a4}
 #nav-counter .counter-products {background:#eff6ed;border-color:#c3d6c1;container-type:inline-size}
 #nav-counter .counter-summary {background:#edf7f6;border-color:#b3d5d0}
 #nav-counter .counter-step {display:flex;align-items:center;gap:9px;font-size:1.125rem;font-weight:900;line-height:1.35}
 #nav-counter .counter-step-number {display:inline-flex;align-items:center;justify-content:center;flex:none;width:30px;height:30px;border-radius:10px;font-weight:900;font-size:.95rem;background:var(--step-bg);color:var(--step-ink)}
 #nav-counter .counter-date {--step-bg:#f2cdbd;--step-ink:#753d2c}
 #nav-counter .counter-products {--step-bg:#cfe2ca;--step-ink:#36563b}
 #nav-counter .counter-summary {--step-bg:#c5e3df;--step-ink:#215b60}
 #nav-counter .counter-date-choice {background:#fffaf6;border-color:#dbbbaa;color:#593e32}
 #nav-counter .counter-date-choice[aria-pressed=true] {background:#f1cbb8;border-color:#985940;color:#613420;box-shadow:inset 0 0 0 1px #985940}
 #nav-counter .counter-date-choice:disabled {background:#eee9e4;border-color:#d6ccc5;color:#746d66;opacity:.65}
 #nav-counter .counter-tone-all {--tone:#e3e8df;--edge:#a8b7a4;--ink:#354b3a}
 #nav-counter .counter-tone-peach {--tone:#f6ddd0;--edge:#d0aa95;--ink:#663b29}
 #nav-counter .counter-tone-lilac {--tone:#ebe0f2;--edge:#b9a3cc;--ink:#58426d}
 #nav-counter .counter-tone-sage {--tone:#d9e8d5;--edge:#a3bfa0;--ink:#36553a}
 #nav-counter .counter-tone-yellow {--tone:#f6e8be;--edge:#d0ba76;--ink:#65501f}
 #nav-counter .counter-tone-rose {--tone:#f3dbe0;--edge:#cca0ad;--ink:#713e50}
 #nav-counter .counter-tone-blue {--tone:#dbe8f3;--edge:#a4bbd2;--ink:#34536d}
 #nav-counter .counter-tone-sand {--tone:#ede2d1;--edge:#c9b394;--ink:#654e32}
 #nav-counter .counter-category {background:var(--tone);border-color:var(--edge);color:var(--ink);line-height:1.25}
 #nav-counter .counter-category[aria-pressed=true] {border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);font-weight:900}
 #nav-counter .counter-category[aria-pressed=true]::before {content:'✓ ';font-weight:900}
 #nav-counter .counter-group {border-color:var(--edge);background:#fafcf9}
 #nav-counter .counter-group h3 {background:var(--tone);color:var(--ink);border-bottom:1px solid var(--edge)}
 #nav-counter .counter-product {background:#fffdfa;border-color:#d5dfd1;display:flex;flex-direction:column;justify-content:space-between}
 #nav-counter .counter-product[data-selected=true] {background:#fff2d6;border-color:#b58a3d;box-shadow:inset 0 0 0 1px #b58a3d}
 #nav-counter .counter-product[data-selected=true] .counter-quantity {background:#eed4a0;color:#563c16}
 #nav-counter .counter-product-grid {grid-template-columns:minmax(0,1fr)}
 #nav-counter .counter-quantity {display:inline-flex;align-items:center;justify-content:center;min-height:38px;min-width:42px;border-radius:10px;padding:4px 8px;background:#eef3eb;color:#304735;text-align:center}
 #nav-counter .counter-minus {background:#f5f7f2;border-color:#b7c8b3;color:#36563b}
 #nav-counter .counter-plus {background:#d3e6ce;border:1px solid #93b18e;color:#2d4d31}
 #nav-counter .counter-plus:hover {background:#bad5b4}
 #nav-counter .counter-total {background:#fffdfa;border:1px solid #b3d5d0}
 #nav-counter .counter-deposit {background:#c9e6df;color:#174e4b;border:1px solid #90c1b6}
 #nav-counter .counter-balance {background:#f7efdf;border:1px solid #d6c29d;color:#59472a}
 #nav-counter .counter-cart {background:#fffdfa;border-color:#bfd5d0}
 #nav-counter .counter-cart li {border-color:#d9e5e0}
 #nav-counter .counter-confirm {background:#d9ecda;border-color:#accbad;color:#315b36}
 #nav-counter .counter-secondary {background:#f4ebde;border-color:#d8c8b4;color:#5d4c38}
 @container (min-width:480px) {#nav-counter .counter-product-grid {grid-template-columns:repeat(2,minmax(0,1fr))}}
 @media (min-width:768px) and (orientation:landscape), (min-width:1024px) {
  #nav-counter .counter-layout {grid-template-columns:minmax(0,1fr) clamp(285px,35vw,410px)}
  #nav-counter .counter-summary {position:sticky;top:96px;max-height:calc(100dvh - 112px);overflow-y:auto;overscroll-behavior:contain}
 }
 @media (max-width:500px) {#nav-counter .counter-deposit {flex-wrap:wrap;gap:4px}}
 }`}</style>
 <div className="mb-4 flex flex-wrap items-center justify-between gap-2">{back}{!admin&&<Link href="/mostrador/historial" className="counter-secondary min-h-11 rounded-xl border px-4 py-2 font-bold">🧾 Histórico de pedidos / Reimprimir</Link>}{!admin&&<button type="button" className="counter-secondary min-h-11 rounded-xl border px-4 font-bold" disabled={busy} onClick={async()=>{try{await request('session','DELETE');setAuth(false);setCatalog(null);reset()}catch(e){setError((e as Error).message)}}}>Salir</button>}</div>
 {receipt?<><div className="mb-4 rounded-2xl border border-teal-300 bg-teal-50 p-4"><h1 className="text-2xl font-black text-teal-900">Reserva guardada</h1><p className="mt-1">El cobro se ha registrado. Se abre la impresión automáticamente. Si no sale el ticket, puedes volver a imprimirlo.</p></div>
 <div id="counter-ticket" className="mx-auto max-w-md rounded-xl border bg-white p-5 text-sm shadow-sm">
 <div className="text-center"><h2 className="text-2xl font-black">AriMar</h2><p>100 % sin gluten · Playa de Arinaga</p><p className="mt-2 font-black">JUSTIFICANTE DE RESERVA NAVIDAD 2026</p><p className="mt-2 break-all font-mono text-xs font-bold">{receipt.reference}</p></div>
 <div className="my-3 border-y border-dashed py-3"><p><b>Cliente:</b> {receipt.name}</p><div className="my-2 rounded-lg border border-slate-400 p-2 text-center"><p className="text-xs font-bold uppercase">Fecha de recogida</p><p className="text-lg font-black">{receipt.pickup_date.split('-').reverse().join('/')}</p><p className="text-base font-black">{receipt.slot} h</p></div><p><b>Teléfono:</b> {receipt.phone}</p></div>
 <ul className="divide-y divide-dashed">{receipt.items.map(i=><li key={i.product_id} className="flex items-start justify-between gap-2 py-2"><span className="min-w-0 break-words">{Number(i.quantity).toLocaleString('es-ES')}{i.quantity_kind==='KG'?' kg':' ×'} {i.name}<small className="block text-xs">{i.unit}</small></span><b className="shrink-0">{money(i.line_cents)}</b></li>)}</ul>
 <div className="mt-3 space-y-1 border-t border-dashed pt-3"><p className="flex justify-between gap-2 font-black">TOTAL MENÚ (IGIC incl.) <span>{money(receipt.total_cents)}</span></p><p className="flex justify-between font-bold">Anticipo menú (50 %) <span>{money(receipt.deposit_cents)}</span></p>{receipt.pata_ref&&<><p>{receipt.pata_qty} × Pata asada (100 %) · {receipt.pata_date&&dateLabel(receipt.pata_date)} · {receipt.pata_ref} · {money(receipt.pata_paid??0)}</p><p>Total pedido {money(receipt.total_cents+(receipt.pata_paid??0))}</p><p className="font-black">Abonado {money(receipt.deposit_cents+(receipt.pata_paid??0))}</p></>}<div className="my-2 rounded-lg border-2 border-slate-800 p-2 text-center"><p className="text-xs font-bold uppercase">Pendiente de pago</p><p className="text-xl font-black">{money(receipt.balance_cents)}</p></div><p className="mt-2 text-xs">Forma de pago: {receipt.payment_method==='CASH'?'Efectivo':'Tarjeta'}</p>{receipt.notes&&<p className="text-xs">Observaciones: {receipt.notes}</p>}<p className="text-xs">Atendido por: {receipt.operator}</p></div>
 <p className="mt-3 text-center text-xs">Presenta este justificante al recoger tu pedido. No sustituye al ticket o factura del cobro.</p>
 </div><div className="ticket-actions mx-auto mt-5 flex max-w-md flex-wrap gap-3"><button className={button+' flex-1'} onClick={()=>window.print()}>Reimprimir justificante</button><button className="counter-secondary min-h-12 flex-1 rounded-xl border px-3 font-bold" onClick={reset}>Nueva reserva</button></div></>:
 <><h1 className="text-3xl font-black">Reserva Navidad</h1><p className="mt-1 text-slate-600">Anticipo del menú navideño 50 % · Pata asada 100 %.</p><p className="mt-2 text-sm text-slate-600">En Asados completos puedes añadir la pata a la cesta. El cupo se confirma al guardar el cobro.</p>
 {error&&<p role="alert" className="my-3 rounded-xl bg-rose-50 p-3 font-semibold text-rose-800">{error}</p>}
 {!catalog?<p className="mt-6">Cargando catálogo… <button className="underline" onClick={load}>Reintentar</button></p>:!catalog.enabled?<p className="mt-6 rounded-xl bg-amber-50 p-4">La campaña de Navidad no está disponible.</p>:<form onSubmit={save} className="counter-layout mt-5 grid items-start gap-4">
 <fieldset disabled={busy} className="min-w-0 space-y-4"><div className="counter-date rounded-2xl border p-4"><h2 className="counter-step"><span className="counter-step-number">1</span>Fecha de recogida</h2><p className="mt-2 text-sm font-semibold">{firstDay>NAVIDAD_LAST_DAY?'Plazo de reservas cerrado.':'Reservas internas desde hoy hasta el 6 de enero. Confirma la disponibilidad con cocina.'}</p><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{catalog.days.map(d=><button type="button" key={d.date} disabled={!isCounterPickupAllowed(d.date,today)} aria-pressed={!other&&date===d.date} onClick={()=>{changeMenuDate(d.date,false)}} className="counter-date-choice min-h-12 rounded-xl border px-2 py-2 text-sm font-bold capitalize">{dateLabel(d.date)}</button>)}<button type="button" onClick={()=>{changeMenuDate('',true)}} aria-pressed={other} className="counter-date-choice min-h-12 rounded-xl border p-2 text-sm font-bold">Otra fecha</button></div>{other&&<input className={input} type="date" min={today} max={NAVIDAD_LAST_DAY} value={date} onChange={e=>{changeMenuDate(e.target.value,true)}} required/>}<label className="mt-3 block text-sm font-bold">Hora<select className={input} required value={slot} onChange={e=>setSlot(e.target.value)}><option value="">Selecciona hora</option>{slots.map(s=><option key={s}>{s}</option>)}</select></label></div>
 <div className="counter-products rounded-2xl border p-3 sm:p-4"><h2 className="counter-step"><span className="counter-step-number">2</span>Elige los platos</h2><div className="my-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{[{id:'todos',name:'Todo'},...categories].map(c=><button type="button" key={c.id} aria-pressed={category===c.id} onClick={()=>setCategory(c.id)} className={'counter-category min-h-12 rounded-xl border px-2 py-2 text-sm font-bold '+categoryPalette[c.id]}>{c.name}</button>)}</div>
 <div hidden={category!=='todos'&&category!=='asados'} className="mb-3"><article className="counter-product col-span-full min-w-0 rounded-xl border p-3"><h4 className="font-bold">Pata asada · 90 €</h4><PataNavidad area={admin?"admin":"mostrador"} day={pataDate} change={changePataDay} combo={{date,qty:pataQty,select:selectPata,check:setPataOK}}/></article></div>
 {categories.filter(c=>category==='todos'||category===c.id).map(c=><section key={c.id} className={'counter-group mb-3 overflow-hidden rounded-xl border '+categoryPalette[c.id]}><h3 className="px-3 py-2.5 font-black">{c.name}</h3><div className="counter-product-grid grid gap-2 p-2">{products.filter(p=>p.category===c.id).map(p=><article key={p.id} data-selected={cart[p.id]>0} className="counter-product min-w-0 rounded-xl border p-3"><p className="font-bold">{p.name}</p><p className="text-xs text-slate-600">{p.unit} · {money(p.price_cents||0)}{isWeight(p)?'/kg':''}</p><div className="mt-2 flex items-center justify-between gap-1"><button type="button" aria-label={'Quitar '+p.name} disabled={!cart[p.id]} onClick={()=>quantity(p,-1)} className="counter-minus h-12 w-12 shrink-0 rounded-xl border text-xl font-black disabled:opacity-40">−</button><span className="counter-quantity font-bold tabular-nums">{cart[p.id]?quantityText(p,cart[p.id]):'0'}</span><button type="button" aria-label={'Añadir '+p.name} onClick={()=>quantity(p,1)} className="counter-plus h-12 w-12 shrink-0 rounded-xl text-xl font-black">+</button></div></article>)}</div></section>)}</div></fieldset>
 <fieldset disabled={busy} className="counter-summary min-w-0 rounded-2xl border p-4 shadow-sm"><h2 className="counter-step"><span className="counter-step-number">3</span>Resumen y cobro</h2>
 {!selected.length?(!pataQty&&<p className="mt-3 text-sm text-slate-500">Añade productos al menú o una pata asada.</p>):<ul className="counter-cart mt-3 divide-y rounded-xl border px-3">{selected.map(({product:p,quantity:q})=><li key={p.id} className="flex justify-between gap-2 py-2 text-sm"><span>{quantityText(p,q)} {p.name}</span><b className="shrink-0">{money(Math.round(q*(p.price_cents||0)))}</b></li>)}</ul>}
 {estimate.base.max>0&&<p className="mt-2 text-sm text-slate-600">Comensales orientativos: {rangeText(estimate.base)}. {estimate.note}</p>}
 {pataQty>0&&<div className="mt-2 rounded-xl border p-3"><strong>{pataQty} × Pata asada · {money(pataCost)}</strong><button className="ml-2 min-h-11 underline" type="button" onClick={()=>selectPata(0)}>Quitar pata</button><p className="font-bold">Recogida de la pata · {pataDate?dateLabel(pataDate):'Elige el día'}</p>{date&&pataDate!==date&&selected.length>0&&<p className="text-amber-900">La pata y el menú se recogen en fechas distintas.</p>}</div>}
 <div className="counter-total mt-3 space-y-2 rounded-xl p-3"><p className="flex items-center justify-between gap-2 font-black">Total menú <span className="text-xl tabular-nums">{money(total)}</span></p><p className="counter-deposit flex items-center justify-between gap-2 rounded-xl p-3 font-black"><span className="text-sm">Anticipo menú navideño (50 %)</span><span className="shrink-0 text-2xl tabular-nums">{money(deposit)}</span></p>{pataQty>0&&<><p>Pata asada (100 %) · {money(pataCost)}</p><p>Total del pedido · {money(total+pataCost)}</p><p className="text-xl font-black">Cobrar ahora · {money(due)}</p></>}<p className="counter-balance flex items-center justify-between gap-2 rounded-xl p-3 text-sm font-bold">Pendiente en recogida <span className="shrink-0 text-lg tabular-nums">{money(total-deposit)}</span></p></div>
 <label className="mt-3 block text-sm font-bold">Nombre del cliente<input className={input} required minLength={2} maxLength={120} value={name} onChange={e=>setName(e.target.value)}/></label><label className="mt-3 block text-sm font-bold">Teléfono<input className={input} required type="tel" minLength={7} maxLength={30} value={phone} onChange={e=>setPhone(e.target.value)}/></label><label className="mt-3 block text-sm font-bold">Empleado<input className={input} required minLength={2} maxLength={60} value={operator} onChange={e=>setOperator(e.target.value)}/></label>
 <label className="mt-3 block text-sm font-bold">Observaciones<textarea className={input} rows={2} maxLength={500} value={notes} onChange={e=>setNotes(e.target.value)}/></label>
 <label className="mt-3 block text-sm font-bold">Forma de pago<select className={input} value={method} onChange={e=>{setMethod(e.target.value);setReceived(false)}}><option value="CASH">Efectivo</option><option value="CARD">Tarjeta</option></select></label>
 <label className="counter-confirm mt-4 flex items-start gap-3 rounded-xl border p-3 font-bold"><input type="checkbox" className="mt-1 h-5 w-5 shrink-0" checked={received} onChange={e=>setReceived(e.target.checked)} required/>Confirmo que he cobrado {money(due)}{pataQty>0?(selected.length?" (50 % del menú y 100 % de la pata)":" (100 % de la pata)"):""} y la cocina puede aceptar el encargo.</label>
 <p className="mt-2 text-xs text-slate-700">Si cambias las cantidades o la forma de pago, tendrás que volver a confirmar el cobro.</p>
 <div id="save-status" role="status" aria-live="polite">{!busy&&missing.length>0&&<div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"><strong>Para poder guardar</strong><ul className="mt-1 list-disc space-y-1 pl-5">{missing.map(item=><li key={String(item)}>{item}</li>)}</ul></div>}</div>
 <button type="submit" aria-describedby="save-status" className={button+' mt-4 w-full'} disabled={busy||missing.length>0}>{busy?'Guardando…':'Guardar e imprimir'}</button><p className="mt-2 text-xs text-slate-600">Confirma el cobro solo cuando hayas recibido el dinero. La referencia de reserva se genera automáticamente. El justificante no sustituye al documento fiscal correspondiente.</p>{error&&<p role="alert" className="mt-3 text-sm font-semibold text-rose-800">{error}</p>}
 </fieldset></form>}</>}
 </section>
}

