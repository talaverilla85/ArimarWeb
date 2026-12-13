'use client'
import {useEffect,useState} from 'react'
import {managementUrl,workshopDate,workshopUrl,type RealSummary} from '@/lib/tallerNavidad'
import css from '../../../taller-navidad/taller.module.css'

export default function Agenda(){
 const [list,setList]=useState<RealSummary[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(true)
 async function reload(){
  setError('');setBusy(true)
  try{
   const r=await fetch('/api/navidad/admin/talleres',{cache:'no-store'})
   const result=await r.json()
   if(!r.ok)throw Error(result.error)
   setList(result.list)
  }catch(e){setList([]);setError((e as Error).message)}finally{setBusy(false)}
 }
 useEffect(()=>{void reload()},[])
 const card=(item:RealSummary)=><article key={item.id} className={css.card}>
  <strong>{workshopDate(item.date)} · {item.time} h</strong>
  <h2>{item.title}</h2>
  <p>{item.confirmed} de {item.capacity} plazas confirmadas</p>
  <p>Solicitudes pendientes · {item.requests} <br/>Grupos en espera · {item.waiting}</p>
  <a href={managementUrl(item.id)}>Gestionar inscripciones y asistencia →</a>
  <a href={workshopUrl(item.id)} target="_blank" rel="noreferrer">Ver formulario ↗</a>
 </article>
 return <div className={css.wrap}><div className={css.box}>
  <header className={css.compact}><small>ARIMAR · INSCRIPCIONES REALES</small><h1>Mis talleres</h1></header>
  <div className={css.body}>
   <div className={css.tools}><button disabled={busy} onClick={reload}>{busy?'Cargando…':'Actualizar'}</button><a href="/admin">Administración</a></div>
   {error?<p role="alert">{error} <a href="/admin">Iniciar sesión</a></p>:<>
    {list.filter(x=>!x.closed).map(card)}
    {!busy&&!list.some(x=>!x.closed)&&<p>No hay inscripciones abiertas.</p>}
    <details><summary>Pausados y finalizados · {list.filter(x=>x.closed).length}</summary>{list.filter(x=>x.closed).reverse().map(card)}</details>
    <p>Para abrir otro taller, prepara su fecha en la agenda privada y pulsa «Abrir inscripciones reales». Los cambios de la demo no afectan a las fichas ya abiertas.</p>
    <a href="/admin/experiencias">Preparar un taller en la agenda privada →</a>
   </>}
  </div>
 </div></div>
}
