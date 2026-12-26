'use client'

import {useEffect,useMemo,useState} from 'react'
import Link from 'next/link'
import {dateLabel,money} from '@/lib/navidadTypes'

type Linea={
 product_id:string;name:string;unit:string;quantity:number|string;
 quantity_kind:string;line_cents:number
}
type Pedido={
 id:string;tipo:'MENU'|'PATA';reference:string;date:string;slot:string|null;
 name:string;phone:string|null;operator:string|null;notes:string|null;
 status:string;source:string;created_at:string;
 total_cents:number;deposit_cents:number;balance_cents:number;
 payment_method:string|null;settlement_cents:number|null;settlement_method:string|null;
 revision:number;items:Linea[];
 pata_ref:string|null;pata_date:string|null;pata_qty:number|null;
 pata_paid:number|null;pata_status:string|null;quantity?:number
}
const btn='inline-flex min-h-11 items-center justify-center rounded-xl bg-[#17666d] px-4 py-2.5 font-bold text-white hover:bg-[#12545a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17666d] disabled:opacity-50'
const secondary='inline-flex min-h-11 items-center justify-center rounded-xl border border-[#aac3bd] bg-white px-4 py-2.5 font-bold text-[#264c46] hover:bg-[#edf5f2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17666d]'
const field='w-full min-h-12 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900'
const stateName:Record<string,string>={
 CONFIRMED:'Confirmado',READY:'Preparado',COLLECTED:'Recogido',
 CANCELLED:'Anulado',CANCELED:'Anulada',PAID:'Pagada',MANUAL_CONFIRMED:'Confirmada'
}
const payName:Record<string,string>={
 CASH:'Efectivo',CARD:'Tarjeta',ONLINE:'Pago online',MONEI:'Pago online'
}
const fmtDate=(date:string)=>date?date.slice(8,10)+'/'+date.slice(5,7)+'/'+date.slice(0,4):'—'
const fmtAmount=(n:unknown)=>money(Number(n)||0)
const fmtQty=(n:unknown,kind:string)=>(Number(n)||0).toLocaleString('es-ES',{maximumFractionDigits:2})+(kind==='KG'?' kg':' ×')
const isCancelled=(p:Pedido)=>['CANCELLED','CANCELED'].includes(p.status)
const getStatus=(p:Pedido)=>stateName[p.status]||p.status
const fCreated=(s:string)=>new Date(s).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short',timeZone:'Atlantic/Canary'})
const filteredPageSize=24

export default function HistorialPedidos(){
 const [orders,setOrders]=useState<Pedido[]>([])
 const [loading,setLoading]=useState(true),[refreshing,setRefreshing]=useState(false)
 const [error,setError]=useState(''),[denied,setDenied]=useState(false)
 const [query,setQuery]=useState(''),[kind,setKind]=useState('todos')
 const [status,setStatus]=useState('todos'),[date,setDate]=useState('')
 const [page,setPage]=useState(1),[ticket,setTicket]=useState<Pedido|null>(null)

 async function load(refresh=false){
  if(refresh)setRefreshing(true);else setLoading(true)
  setError('')
  try{
   const response=await fetch('/api/pata-asada/staff/historial',{cache:'no-store',credentials:'same-origin'})
   const result: {orders?:Pedido[];error?:string}=await response.json()
   if(response.status===401){setDenied(true);setOrders([]);return}
   if(!response.ok||!Array.isArray(result.orders))throw Error(result.error||'No se pudo consultar el histórico.')
   setDenied(false);setOrders(result.orders)
   if(refresh)setPage(1)
  }catch(e){setError((e as Error).message)}
  finally{setLoading(false);setRefreshing(false)}
 }
 useEffect(()=>{void load()},[])

 const filtered=useMemo(()=>{
  const term=query.trim().toLocaleLowerCase('es-ES')
  return orders.filter(p=>{
   if(kind!=='todos'&&p.tipo!==kind)return false
   if(date&&p.date!==date)return false
   if(status==='pendiente'&&(isCancelled(p)||p.status==='COLLECTED'))return false
   if(status==='recogido'&&p.status!=='COLLECTED')return false
   if(status==='anulado'&&!isCancelled(p))return false
   if(term&&![p.reference,p.name,p.phone||'',p.operator||'',p.pata_ref||'']
    .some(v=>v.toLocaleLowerCase('es-ES').includes(term)))return false
   return true
  })
 },[orders,kind,date,status,query])
 const pages=Math.max(1,Math.ceil(filtered.length/filteredPageSize))
 const currentPage=Math.min(page,pages)
 const visible=filtered.slice((currentPage-1)*filteredPageSize,currentPage*filteredPageSize)
 function updateFilter(update:()=>void){update();setPage(1)}
 const menuCount=orders.filter(p=>p.tipo==='MENU').length
 const pataCount=orders.filter(p=>p.tipo==='PATA').length

 return <section className="mx-auto max-w-7xl px-3 pb-20 pt-24 text-[#243d3c] sm:px-6 sm:pt-28">
  <style>{`@media print {
    @page {margin:3mm}
    html,body {background:white!important;color:black!important}
    body * {visibility:hidden!important}
    body *:has(#historial-ticket) {overflow:visible!important;max-height:none!important;max-width:none!important;position:static!important}
    #historial-ticket,#historial-ticket * {visibility:visible!important}
    #historial-ticket {position:absolute!important;top:0!important;left:0!important;
      width:72mm!important;max-width:72mm!important;min-height:0!important;
      padding:0!important;margin:0!important;border:0!important;
      border-radius:0!important;box-shadow:none!important;overflow:visible!important;
      font-size:11px!important;line-height:1.35!important;background:white!important}
    #historial-ticket * {color:black!important;background:white!important}
    #historial-ticket li {break-inside:avoid}
    #historial-ticket .only-screen {display:none!important}
  }`}</style>
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
   <Link href="/mostrador" className={secondary}>← Volver a mostrador</Link>
   <button type="button" className={secondary} disabled={loading||refreshing}
    onClick={()=>void load(true)}>{refreshing?'Actualizando…':'Actualizar pedidos'}</button>
  </div>
  <div className="mb-8">
   <p className="text-xs font-black uppercase tracking-[.2em] text-[#17666d]">AriMar · Gestión de mostrador</p>
   <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Histórico de pedidos</h1>
   <p className="mt-3 max-w-3xl leading-relaxed text-slate-600">
    Consulta pedidos de menús de Navidad y reservas de pata asada. Busca por cliente,
    teléfono o referencia y reimprime el justificante en la impresora de tickets.
    Los pedidos que incluyen pata aparecen una sola vez.
   </p>
  </div>
  {denied?<section className="rounded-2xl border border-amber-300 bg-amber-50 p-6">
    <h2 className="text-xl font-black">Inicia sesión en mostrador</h2>
    <p className="mt-2 text-slate-700">El histórico contiene datos de clientes y solo está disponible para el equipo autorizado.</p>
    <Link href="/mostrador" className={btn+' mt-4'}>Acceder al mostrador</Link>
   </section>:<>
   <div className="mb-6 grid gap-3 sm:grid-cols-3">
    <div className="rounded-2xl border border-[#c2d6d1] bg-[#edf6f3] p-5"><p className="text-sm font-bold text-[#30564f]">Pedidos registrados</p><p className="mt-1 text-3xl font-black tabular-nums">{orders.length}</p></div>
    <div className="rounded-2xl border border-[#dbcbb9] bg-[#f7f0e5] p-5"><p className="text-sm font-bold text-[#675444]">Menús Navidad</p><p className="mt-1 text-3xl font-black tabular-nums">{menuCount}</p></div>
    <div className="rounded-2xl border border-[#b7d1d6] bg-[#ecf5f8] p-5"><p className="text-sm font-bold text-[#315760]">Patas independientes</p><p className="mt-1 text-3xl font-black tabular-nums">{pataCount}</p></div>
   </div>
   <section aria-label="Filtros del histórico" className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
    <label className="text-sm font-bold">Buscar cliente, teléfono o referencia
     <input className={field+' mt-2'} value={query} onChange={e=>updateFilter(()=>setQuery(e.target.value))} placeholder="Ej. NAV-..., María, 6..."/>
    </label>
    <label className="text-sm font-bold">Tipo de pedido
     <select className={field+' mt-2'} value={kind} onChange={e=>updateFilter(()=>setKind(e.target.value))}>
      <option value="todos">Todos los pedidos</option><option value="MENU">Menús de Navidad</option><option value="PATA">Pata asada</option>
     </select>
    </label>
    <label className="text-sm font-bold">Estado
     <select className={field+' mt-2'} value={status} onChange={e=>updateFilter(()=>setStatus(e.target.value))}>
      <option value="todos">Todos los estados</option><option value="pendiente">Sin anular ni recoger</option>
      <option value="recogido">Recogidos</option><option value="anulado">Anulados</option>
     </select>
    </label>
    <label className="text-sm font-bold">Fecha de recogida
     <input type="date" className={field+' mt-2'} value={date} onChange={e=>updateFilter(()=>setDate(e.target.value))}/>
    </label>
   </section>
   {error&&<div role="alert" className="mb-6 rounded-xl border border-rose-300 bg-rose-50 p-4 font-bold text-rose-800">{error}</div>}
   {loading?<p className="rounded-xl bg-white p-8 text-center" role="status">Cargando histórico…</p>:
    <section aria-label="Pedidos guardados" className="space-y-3">
     <p className="text-sm text-slate-600" role="status">{filtered.length} pedidos encontrados · Ordenados por fecha de registro, más recientes primero.</p>
     {visible.length===0?<div className="rounded-xl border bg-white p-8 text-center text-slate-600">No hay pedidos con estos filtros.</div>:
      visible.map(o=><article key={o.tipo+o.id} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-[1fr_auto] sm:items-center">
       <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
         <span className={'rounded-md px-2 py-1 '+(o.tipo==='MENU'?'bg-[#f5e5e8] text-[#752f48]':'bg-[#e2f2eb] text-[#1b6557]')}>{o.tipo==='MENU'?'Menú Navidad':'Pata asada'}</span>
         <span className={'rounded-md px-2 py-1 '+(isCancelled(o)?'bg-rose-100 text-rose-800':o.status==='COLLECTED'?'bg-blue-100 text-blue-800':'bg-amber-100 text-amber-900')}>{getStatus(o)}</span>
         <span className="text-slate-500">Registrado {fCreated(o.created_at)}</span>
        </div>
        <p className="mt-2 break-all text-sm font-bold text-slate-500">{o.reference}</p>
        <h2 className="mt-1 text-lg font-black">{o.name}</h2>
        <p className="mt-1 text-sm text-slate-600"><strong>Recogida:</strong> {fmtDate(o.date)}{o.slot?' · '+o.slot+' h':''}{o.phone?' · '+o.phone:''}</p>
        {o.tipo==='MENU'&&o.pata_ref&&<p className="mt-1 text-xs font-bold text-[#17666d]">Incluye pata asada · {o.pata_ref}</p>}
       </div>
       <div className="flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
        <p className="text-lg font-black tabular-nums">{fmtAmount(o.total_cents+(o.tipo==='MENU'&&o.pata_status==='MANUAL_CONFIRMED'?Number(o.pata_paid||0):0))}</p>
        <button type="button" className={btn} onClick={()=>setTicket(o)}>Ver / imprimir ticket</button>
       </div>
      </article>)}
     {pages>1&&<nav aria-label="Paginación del histórico" className="flex items-center justify-center gap-4 py-5">
      <button type="button" className={secondary} disabled={currentPage<=1} onClick={()=>setPage(currentPage-1)}>Anterior</button>
      <span className="text-sm font-bold">Página {currentPage} de {pages}</span>
      <button type="button" className={secondary} disabled={currentPage>=pages} onClick={()=>setPage(currentPage+1)}>Siguiente</button>
     </nav>}
    </section>}
   </>}
   {ticket&&<div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/70 p-3" role="presentation">
    <div className="flex max-h-[96dvh] w-full max-w-sm flex-col overflow-hidden rounded-2xl bg-white shadow-2xl" role="dialog" aria-modal="true" aria-label={'Justificante '+ticket.reference}>
     <div className="flex items-center justify-between gap-3 border-b p-3 only-screen">
      <strong className="text-lg">Vista previa del ticket</strong>
      <button type="button" className={secondary} onClick={()=>setTicket(null)}>Cerrar</button>
     </div>
     <div className="overflow-y-auto p-4">
      <div id="historial-ticket" className="mx-auto max-w-[72mm] bg-white px-2 py-3 text-[11px] leading-snug text-black">
       <div className="text-center">
        <h2 className="text-2xl font-black">AriMar</h2>
        <p>100 % sin gluten · Playa de Arinaga</p>
        <p className="mt-3 font-black">JUSTIFICANTE DE PEDIDO</p>
        <p className="mt-1 font-black">{ticket.tipo==='MENU'?'MENÚ NAVIDAD 2026':'PATA ASADA'}</p>
        <p className="mt-1 break-all font-mono text-xs font-bold">{ticket.reference}{ticket.revision>0?' · Rev. '+ticket.revision:''}</p>
        {isCancelled(ticket)&&<p className="mt-2 border-2 border-black p-1 font-black">PEDIDO ANULADO</p>}
       </div>
       <div className="my-3 border-y border-dashed border-slate-600 py-3">
        <p className="text-xs">Cliente: <strong>{ticket.name}</strong></p>
        {ticket.phone&&<p>Teléfono: {ticket.phone}</p>}
        <div className="my-2 border border-black p-2 text-center">
         <p className="text-xs font-black uppercase">Recogida</p>
         <p className="text-lg font-black">{fmtDate(ticket.date)}</p>
         {ticket.slot&&<p className="text-base font-black">{ticket.slot} h</p>}
        </div>
        <p>Estado: {getStatus(ticket)}</p>
        {ticket.operator&&<p>Atendido por: {ticket.operator}</p>}
       </div>
       <div className="divide-y divide-dashed divide-slate-400">
        {ticket.tipo==='MENU'?ticket.items.map((i,j)=>
         <div key={i.product_id+j} className="flex items-start justify-between gap-2 py-2">
          <div className="min-w-0"><span className="break-words">{fmtQty(i.quantity,i.quantity_kind)} {i.name}</span><small className="block text-[10px]">{i.unit}</small></div>
          <b className="shrink-0">{fmtAmount(i.line_cents)}</b>
         </div>):
         <div className="flex justify-between gap-2 py-2">
          <span>{ticket.quantity||1} × Pata asada entera</span>
          <b>{fmtAmount(ticket.total_cents)}</b>
         </div>}
       </div>
       {ticket.tipo==='MENU'?<div className="mt-3 space-y-1 border-t border-dashed border-black pt-3">
        <p className="flex justify-between gap-2 font-black"><span>Total menú</span><span>{fmtAmount(ticket.total_cents)}</span></p>
        <p className="flex justify-between gap-2"><span>Anticipo menú</span><span>{fmtAmount(ticket.deposit_cents)}</span></p>
        {ticket.pata_ref&&<div className="border-y border-dotted py-2">
         <p className="font-bold">{ticket.pata_qty} × Pata asada · {ticket.pata_ref}</p>
         {ticket.pata_date&&<p>Recogida de la pata: {fmtDate(ticket.pata_date)}</p>}
         <p>{ticket.pata_status==='CANCELED'?'Pata anulada':ticket.pata_status==='MANUAL_CONFIRMED'?'Pata abonada al 100 % · '+fmtAmount(ticket.pata_paid):'Pata pendiente de verificar'}</p>
        </div>}
        {ticket.pata_status==='MANUAL_CONFIRMED'&&<p className="flex justify-between gap-2 font-black"><span>Total menú + pata</span><span>{fmtAmount(ticket.total_cents+Number(ticket.pata_paid||0))}</span></p>}
        <div className="mt-2 border-2 border-black p-2 text-center font-black">
         {isCancelled(ticket)?'MENÚ ANULADO · Revisar devoluciones':ticket.status==='COLLECTED'?'PEDIDO RECOGIDO · LIQUIDADO':(ticket.balance_cents<0?'A devolver: ':'Pendiente de cobro: ')+fmtAmount(Math.abs(ticket.balance_cents))}
        </div>
       </div>:<div className="mt-3 border-t border-dashed border-black pt-3">
        <p className="font-black">Total {fmtAmount(ticket.total_cents)}</p>
        <p>{isCancelled(ticket)?'Reserva anulada · Revisar devolución': 'Reserva abonada al 100 %'}</p>
        <p>Pago: {payName[ticket.payment_method||'']||ticket.payment_method||'A consultar'}</p>
       </div>}
       {ticket.notes&&<p className="mt-3 whitespace-pre-wrap border-t border-dashed pt-2">Observaciones: {ticket.notes}</p>}
       <p className="mt-4 border-t border-dashed pt-2 text-center text-[10px]">
        REIMPRESIÓN · {fCreated(ticket.created_at)}
       </p>
       <p className="mt-1 text-center text-[10px]">No sustituye al ticket o factura del cobro.</p>
      </div>
     </div>
     <div className="flex gap-2 border-t bg-white p-3 only-screen">
      <button type="button" className={btn+' flex-1'} onClick={()=>window.print()}>Imprimir en ticketera</button>
      <button type="button" className={secondary} onClick={()=>setTicket(null)}>Volver</button>
     </div>
    </div>
   </div>}
 </section>
}
