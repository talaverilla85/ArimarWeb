'use client'
import {useEffect,useState} from 'react'
import {firstPickupDate,dateISO,operationalDay} from '@/lib/pataReservasDates'
import {dateLabel} from '@/lib/navidadTypes'
import {NAVIDAD_LAST_DAY} from '@/lib/navidadSeason'

const calendar='/pata-asada-gran-canaria'
const anchor='#solicitar-presupuesto'
type Result={date:string,status:'available'|'full'|'closed'|'error',units?:number}
export default function PataNavidad({day,change,area,combo}:{combo?:{date:string;qty:number;select:(n:number)=>void;check?:(ok:boolean)=>void};day:string,change:(value:string)=>void,area?:'admin'|'mostrador'}){
 const [first,setFirst]=useState('')
 const [result,setResult]=useState<Result>()
 const [retry,setRetry]=useState(0)
 useEffect(()=>{
  const update=()=>setFirst(area==='admin'?operationalDay():firstPickupDate())
  update()
  const timer=setInterval(update,30000)
  return ()=>clearInterval(timer)
 },[area])
 const valid=!!first&&dateISO(day)&&day>=first&&day<=NAVIDAD_LAST_DAY
 useEffect(()=>{
  setResult(undefined)
  if(!valid)return
  let active=true
  let controller:AbortController|undefined
  async function check(){
   controller?.abort()
   const current=controller=new AbortController()
   const timeout=setTimeout(()=>current.abort(),10000)
   try{
    const r=await fetch('/api/pata-asada/availability?from='+day+'&to='+day+'&detail=1',{cache:'no-store',signal:current.signal})
    if(!r.ok)throw Error()
    const data=await r.json()
    if(!Array.isArray(data.days)||typeof data.soldOut!=='boolean')throw Error()
    const units=data.days.find((item:{date:string})=>item.date===day)?.available
    if(active&&current===controller)setResult({date:day,units,status:Number.isInteger(units)&&units>0?'available':data.soldOut?'full':'closed'})
   }catch{
    if(active&&current===controller)setResult({date:day,status:'error'})
   }finally{clearTimeout(timeout)}
  }
  const refresh=()=>{if(!document.hidden)void check()}
  void check()
  const timer=setInterval(refresh,60000)
  document.addEventListener('visibilitychange',refresh)
  return ()=>{active=false;controller?.abort();clearInterval(timer);document.removeEventListener('visibilitychange',refresh)}
 },[day,valid,retry])
 const state=valid&&result?.date===day?result:undefined
 const available=state?.status==='available'
 const full=state?.status==='full'
 const failed=state?.status==='error'
 const enough=!!available&&!!combo&&(!!area||day===combo.date)&&combo.qty<=(state?.units??0)
 const check=combo?.check
 useEffect(()=>{check?.(enough)},[check,enough,day])
 const noDates=first>NAVIDAD_LAST_DAY
 const label=noDates?'Consulta otras fechas en el calendario de pata asada.':
  !day?'Elige un día para consultar la disponibilidad.':!first?'Consultando…':!valid?'Fecha fuera de plazo. Elige otro día.':
  !state?'Consultando disponibilidad…':failed?'No se pudo consultar la disponibilidad.':
  (full?'Agotada':available?(state.units===1?'Queda 1 pata':'Quedan '+state.units+' patas'):'No disponible')+' · '+dateLabel(day)
 return <div className="mt-auto pt-4">
  <div className="rounded-xl border border-[#dccba9] bg-[#fbf4e6] p-3 text-sm">
   <strong className="text-[#155d5c]">{combo?'Pata asada · Pago completo':'Reserva independiente del menú'}</strong>
   {!noDates&&<label className="mt-2 block font-semibold">Día de recogida de la pata
    <input type="date" min={first||undefined} max={NAVIDAD_LAST_DAY} value={day} onChange={e=>change(e.target.value)}
     className="mt-1 block w-full min-w-0 max-w-full rounded-lg border border-[#c7bda7] bg-white px-2 py-2 text-base text-slate-900" style={{minHeight:46,appearance:'none'}}/>
   </label>}
   <p role="status" aria-live="polite" className={'mt-2 font-bold '+(full?'text-red-800':available?'text-emerald-800':'text-slate-700')}>{label}</p>
   {failed&&<button type="button" className="min-h-11 font-bold underline" onClick={()=>setRetry(x=>x+1)}>Volver a consultar</button>}
   <p className="my-2 text-sm font-bold">50 % de anticipo del menú navideño y 100 % de la pata asada.</p>
   {!area&&<p className="text-sm">Para incluirla en la consulta del menú, elige primero la fecha de recogida del menú. El envío por WhatsApp no bloquea el cupo.</p>}
   {area&&combo&&<div className="mt-3">
    {combo.qty>0&&<div className="mb-2 flex items-center justify-between gap-2">
     <strong role="status">{combo.qty} en la cesta · {combo.qty*90} €</strong>
     <button type="button" className="min-h-11 rounded-xl border bg-white px-4 font-bold" onClick={()=>combo.select(combo.qty-1)}>− Quitar una</button>
    </div>}
    <button type="button" className="min-h-12 w-full rounded-xl bg-[#17666d] px-3 py-2 font-bold text-white disabled:opacity-50"
     disabled={!available||combo.qty>=Math.min(3,state?.units??0)} onClick={()=>combo.select(combo.qty+1)}>
     {combo.qty>0?combo.qty>=Math.min(3,state?.units??0)?'Máximo disponible':'+ Añadir otra pata':'+ Añadir a la cesta'}
    </button>
    <p className="mt-2 text-xs">Al guardar el cobro se reserva la pata con los datos del cliente y se descuenta del cupo.</p>
   </div>}
   {!area&&combo&&available&&day===combo.date&&<label className="block font-bold">Patas para el menú
    <select className="mt-1 block min-h-12 w-full rounded-lg border bg-white p-2" value={combo.qty} onChange={e=>combo.select(Number(e.target.value))}>
     <option value={0}>Sin pata</option>
     {Array.from({length:Math.min(3,state?.units??0)},(_,i)=><option key={i+1} value={i+1}>{i+1} × 90 € · {(i+1)*90} €</option>)}
     {!enough&&combo.qty>0&&<option disabled value={combo.qty}>Sin cupo para {combo.qty}</option>}
    </select>
   </label>}
   {!area&&combo&&day!==combo.date&&<p>Selecciona el mismo día de recogida del menú para incluir la pata.</p>}
   {!area&&!combo?.qty&&<><a className={'mt-2 flex min-h-12 items-center justify-center rounded-xl px-2 py-2 text-center font-bold '+(available?'bg-primary-600 text-white':'border border-primary-700 text-primary-800 bg-white')}
     href={calendar+(available?'?fecha='+day:'')+anchor} target="_blank" rel="noopener noreferrer">
    {available?combo?'Reservar solo pata asada':'Reservar pata asada':full||state?.status==='closed'?'Ver otras fechas':'Ver calendario de pata asada'} ↗
   </a>
   <p className="mt-2 text-xs text-slate-600">{combo?'Usa este enlace solo si la pata va en otra reserva.':'Se abre aparte para conservar tu menú. AriMar confirmará la reserva.'}</p></>}
  </div>
 </div>
}
