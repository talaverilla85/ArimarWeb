'use client'
import {useEffect,useState} from 'react'
import {canaryTime,destinations,scheduledBanner,type Plan,type Notice} from '@/lib/avisosWeb'
import css from '../../taller-navidad/taller.module.css'
type Settings=Plan&{revision:number}
export default function Avisos(){
 const [plan,setPlan]=useState<Settings>(),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 async function sync(value?:Settings){
  setBusy(true);setMessage('')
  try{
   const r=await fetch('/api/navidad/admin/avisos',value?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(value)}:{cache:'no-store'})
   const result=await r.json()
   if(!r.ok)throw Error(result.error)
   setPlan(result)
   if(value)setMessage('Avisos guardados. Los cambios pueden tardar hasta un minuto en aparecer.')
  }catch(e){setMessage((e as Error).message)}finally{setBusy(false)}
 }
 useEffect(()=>{void sync()},[])
 function edit(i:number,values:Partial<Notice>){
  if(plan)setPlan({...plan,notices:plan.notices.map((n,j)=>j===i?{...n,...values}:n)})
 }
 return <div className={css.wrap}><div className={css.box}>
  <header className={css.compact}><small>ARIMAR · ADMINISTRACIÓN</small><h1>Avisos de la web</h1></header>
  <div className={css.body}>
   <a href="/admin">← Administración</a>
   {plan&&<form className={css.form} onSubmit={e=>{e.preventDefault();void sync(plan)}}>
    <p>Programa la franja superior en hora canaria. Los avisos programados tienen prioridad.</p>
    <label className={css.check}><input type="checkbox" checked={plan.automatic} onChange={e=>setPlan({...plan,automatic:e.target.checked})}/>Mostrar el próximo taller con plazas cuando no haya un aviso activo.</label>
    <div className={css.price}>Vista previa de ahora · {scheduledBanner(plan)?.label||(plan.automatic?'Próximo taller si hay plazas':'Franja oculta')}</div>
    {plan.notices.map((n,i)=><fieldset key={i} className={css.card}>
     <label>Texto del aviso<input required maxLength={85} value={n.label} onChange={e=>edit(i,{label:e.target.value})} placeholder="Descubre nuestra carta de Navidad"/></label>
     <label>Al pulsar, abrir<select value={n.href} onChange={e=>edit(i,{href:e.target.value})}>{Object.entries(destinations).map(([v,name])=><option key={v} value={v}>{name}</option>)}</select></label>
     <label>Inicio<input type="datetime-local" value={n.from} required onChange={e=>edit(i,{from:e.target.value})}/></label>
     <label>Fin<input type="datetime-local" value={n.until} required onChange={e=>edit(i,{until:e.target.value})}/></label>
     <button type="button" className={css.light} onClick={()=>setPlan({...plan,notices:plan.notices.filter((_,j)=>j!==i)})}>Quitar aviso</button>
    </fieldset>)}
    <button className={css.light} type="button" disabled={busy||plan.notices.length>=20} onClick={()=>setPlan({...plan,notices:[...plan.notices,{label:'',href:'/experiencias',from:canaryTime(),until:''}]})}>+ Añadir aviso</button>
    <button disabled={busy}>Guardar cambios</button>
   </form>}
   {message&&<p role="status">{message}</p>}
   {!plan&&busy&&<p>Cargando…</p>}
  </div>
 </div></div>
}
