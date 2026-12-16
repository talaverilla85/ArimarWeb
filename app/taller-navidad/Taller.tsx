'use client'
import {useEffect,useRef,useState,type FormEvent} from 'react'
import {workshopUrl,christmasKey,christmas,askForDate,workshopDate,euro,totals,persons,started,type Workshop,type Register,type Entry} from '@/lib/tallerNavidad'
import css from './taller.module.css'

type Data=Register&{phase?:'ongoing'|'finished',workshop?:Workshop,revision:number,free:number,closed:boolean,waiting?:boolean}
export default function Taller({admin=false,eventId=christmasKey,info}:{admin?:boolean,eventId?:string,info?:Workshop}){
 const [data,setData]=useState<Data>(),[error,setError]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[done,setDone]=useState('')
 const [adults,setAdults]=useState(1),[extra,setExtra]=useState(0),[adding,setAdding]=useState(false)
 const w=data?.workshop??info,legacy=eventId===christmasKey
 const family=legacy||w?.familyExtra!==undefined,link=workshopUrl(eventId)
 const endpoint=legacy?'/taller-navidad':'/talleres?id='+encodeURIComponent(eventId)
 const image=w?.image.startsWith('/images/')?w.image:'/api/talleres/foto?id='+encodeURIComponent(eventId)
 const lock=useRef(false),top=useRef<HTMLDivElement>(null)
 async function run(d?:Record<string,unknown>){
  if(lock.current)return
  lock.current=true;setBusy(true);setError('');setNotice('')
  try{
   const r=await fetch((admin?'/api/navidad/admin':'/api')+endpoint,d?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...d,revision:data?.revision})}:{cache:'no-store'})
   if(r.status===401){setData(undefined);throw Error('Inicia sesión con tu acceso habitual de administración.')}
   const res=await r.json()
   if(!r.ok)throw Error(res.error)
   setData(res)
   if(d){
    if(admin)setNotice('Cambios guardados.')
    else setDone(res.waiting?'Lista de espera':'Solicitud recibida')
   }
   return true
  }catch(e){setError((e as Error).message);top.current?.scrollIntoView({block:'start'});return false}
  finally{lock.current=false;setBusy(false)}
 }
 useEffect(()=>{void run()},[])
 const kids=!family?0:admin?extra:adults+extra
 const wait=!!data&&data.free<adults+kids
 async function submit(ev:FormEvent<HTMLFormElement>){
  ev.preventDefault()
  const form=new FormData(ev.currentTarget)
  if(await run({action:admin?'add':'request',adults,kids,name:form.get('name'),phone:form.get('phone'),email:form.get('email'),privacy:form.has('privacy'),website:form.get('website')})){
   setAdding(false);setAdults(1);setExtra(0);top.current?.scrollIntoView({block:'start'})
  }
 }
 const form=data&&<form onSubmit={submit} className={css.form}>
  <h2>{admin?(family?'Añadir familia confirmada':'Añadir inscripción confirmada'):data.free<(family?2:1)?'Lista de espera':'Solicita tu plaza'}</h2>
  <label>Nombre y apellidos del adulto<input name="name" autoComplete="name" required minLength={2} maxLength={100}/></label>
  <label>Móvil {admin?'(opcional)':''}<input name="phone" type="tel" autoComplete="tel" required={!admin} maxLength={25}/></label>
  <label>Correo electrónico {admin?'(opcional)':''}<input name="email" type="email" autoComplete="email" required={!admin} maxLength={150}/></label>
  <div className={css.row}>
   <label>{!family?'Participantes':admin?'Adultos':'Adulto + niño'}<select value={adults} onChange={e=>{setAdults(+e.target.value);setExtra(0)}}>{Array.from({length:admin||!family?data.capacity:Math.floor(data.capacity/2)},(_,i)=><option key={i} value={i+1}>{i+1}</option>)}</select></label>
   {family&&<label>{admin?'Niños':'Niños extra'}<select value={extra} onChange={e=>setExtra(+e.target.value)}>{Array.from({length:data.capacity-(admin?adults:2*adults)+1},(_,i)=><option key={i}>{i}</option>)}</select></label>}
  </div>
  <strong>{adults+kids} {adults+kids===1?'asistente':'asistentes'} {admin?'':' · '+euro((w?.price??6000)*adults+(w?.familyExtra??2500)*extra)+' en total'}</strong>
  {!admin&&<>
   <input type="hidden" name="website" value=""/>
   <p>{wait?'No quedan plazas para todo el grupo. Puedes apuntarte en lista de espera sin pagar.':'AriMar revisará tu solicitud y te confirmará la disponibilidad. No se realiza ningún cobro aquí.'}</p>
   <label className={css.check}><input type="checkbox" name="privacy" required/><span>He leído la <a href="/legal/privacidad" target="_blank" rel="noreferrer">política de privacidad</a>. AriMar FoodLab S.L. utilizará estos datos para gestionar mi inscripción y contactar conmigo sobre este taller.</span></label>
  </>}
  <button disabled={busy}>{busy?'Guardando…':admin?'Guardar como confirmada':wait?'Apuntarme en lista de espera':'Enviar solicitud'}</button>
  {admin&&<button type="button" className={css.light} onClick={()=>setAdding(false)}>Volver sin guardar</button>}
 </form>
 const summary=data&&admin?totals(data):null
 function card(e:Entry){
  const confirmed=e.status==='confirmed'
  return <article key={e.id} className={css.card}>
   <b>{e.name} · {persons(e)} {persons(e)===1?'plaza':'plazas'}</b>
   <p>{family&&<>Adultos {e.adults} · Niños {e.kids} · </>}{e.manual?'Manual':'Web'} · {new Date(e.created).toLocaleString('es-ES',{timeZone:'Atlantic/Canary'})}</p>
   {e.attendance==='partial'&&<p>Asistencia parcial · {e.arrived} de {persons(e)}</p>}
   {e.operator&&<small>Último cambio · {e.operator}</small>}
   {e.phone&&<a href={'https://wa.me/'+e.phone} target="_blank" rel="noreferrer">WhatsApp +{e.phone}</a>}
   {e.email&&<p>{e.email}</p>}
   {e.status!=='cancelled'&&<div className={css.tools}>
    {!confirmed?<button disabled={busy||summary!.confirmed+persons(e)>data!.capacity} onClick={()=>run({action:'confirm',id:e.id})}>Confirmar grupo</button>:<>
     <button className={e.attendance==='present'?'':css.light} disabled={busy} onClick={()=>run({action:'present',id:e.id})}>{e.attendance==='present'?'✓ Asistió':'Asistió'}</button>
     <button className={e.attendance==='absent'?'':css.light} disabled={busy} onClick={()=>run({action:'absent',id:e.id})}>{e.attendance==='absent'?'✓ No asistió':'No asistió'}</button>
    </>}
    {confirmed&&e.attendance&&<button className={css.light} disabled={busy} onClick={()=>run({action:'reset',id:e.id})}>Borrar marca de asistencia</button>}
    {e.standby&&<button className={css.light} disabled={busy} onClick={()=>run({action:'release',id:e.id})}>Devolver a solicitudes</button>}
    <button className={css.light} disabled={busy} onClick={()=>{if(confirm('¿Cancelar la inscripción de '+e.name+'?'))void run({action:'cancel',id:e.id})}}>Cancelar</button>
   </div>}
  </article>
 }
 return <div className={css.wrap}><div className={css.box}>
  <header className={admin||!legacy?css.compact:css.cover} style={!admin&&w?{backgroundImage:'linear-gradient(0deg,#172e29f5,#172e2944),url("'+image+'")',backgroundSize:'cover',backgroundPosition:'center',paddingTop:100}:undefined}>
   <small>{admin?'GESTIÓN · INSCRIPCIONES REALES':'ARIMAR · 100 % SIN GLUTEN'}</small>
   {w?<><h1>{w.title}</h1><strong>{workshopDate(w.date)}</strong><br/>{w.time} h · {w.duration} min · Playa de Arinaga</>:legacy?<><h1>Dulces navideños en familia</h1>
   <strong>Jueves 17 de diciembre de 2026</strong><br/>18:00 – 21:00 · Playa de Arinaga</>:<h1>AriMar Experiencias</h1>}
  </header>
  <div className={css.body} ref={top}>
   {error&&<div role="alert" className={css.warning}>{error} {admin&&!data&&<a href="/admin">Iniciar sesión</a>} <button className={css.light} onClick={()=>run()}>Actualizar</button></div>}
   {notice&&<p role="status">{notice}</p>}
   {!admin&&<>
    {done?<div className={css.card} role="status"><h2>{done}</h2><p>{done==='Lista de espera'?'Te hemos anotado en espera. Si se libera espacio para tu grupo, podremos contactar contigo.':'¡Gracias por apuntarte! Tu plaza queda pendiente de confirmación por parte de AriMar.'}</p><p>No se ha realizado ningún cobro.</p></div>:<>
     {data?.phase?<div className={css.card}>
      <h2>{data.phase==='finished'?'Finalizado':'En curso'}</h2>
      <b>{data.phase==='finished'?'Lo que cocinamos':'Lo que estamos cocinando'}</b>
      {(w??christmas).menu.map((m,i)=><p key={i}>· {m}</p>)}
      <a href={askForDate((w??christmas).title)} target="_blank" rel="noreferrer">Preguntar por otra fecha por WhatsApp ↗</a>
      <a href="/experiencias">Ver todos los talleres →</a>
     </div>:<>
     {w?<><p>{w.description}</p><div><b>Lo que cocinaremos</b>{w.menu.map((m,i)=><p key={i}>· {m}</p>)}</div>
     <div className={css.price}><b>{euro(w.price)}</b> {family?'un adulto y un niño · '+euro(w.familyExtra!)+' por niño adicional':'por persona'}</div></>:<><p>Una tarde para amasar en familia, decorar galletas y preparar mazapán y polvorones de gofio de millo.</p>
     <div className={css.price}><b>60 €</b> un adulto y un niño · <strong>25 €</strong> por niño adicional</div></>}
     {data?.closed?<h2>Inscripciones cerradas</h2>:form}</>}
    </>}
    <p>AriMar · Avenida Polizón 67, Playa de Arinaga</p>{!data?.phase&&<a href="https://wa.me/34614881678">Consultar por WhatsApp</a>}
   </>}
   {!data&&!error&&<p>Cargando inscripciones…</p>}
   {admin&&data&&summary&&<>
    <div className={css.tools}><button className={css.light} onClick={()=>run()}>Actualizar</button><a href={link} target="_blank" rel="noreferrer">Ver formulario ↗</a><button className={css.light} onClick={async()=>{try{await navigator.clipboard.writeText(link);setNotice('Enlace copiado.')}catch{setNotice(link)}}}>Copiar enlace</button></div>
    <a href={'https://wa.me/?text='+encodeURIComponent((w?.title??'Dulces navideños en familia')+' · AriMar · Solicita tu plaza aquí '+link)} target="_blank" rel="noreferrer">Compartir formulario por WhatsApp ↗</a>
    <h2>{summary.confirmed} de {data.capacity} plazas confirmadas</h2>
    <p>{data.paused||started(w,Date.now())?'Inscripciones cerradas. ':''}Las solicitudes web necesitan tu confirmación. Las personas ya confirmadas por WhatsApp tienen prioridad al añadirlas.</p>
    {adding?form:<button onClick={()=>{setAdding(true);setAdults(1);setExtra(family?1:0)}}>{family?'+ Añadir familia confirmada':'+ Añadir inscripción confirmada'}</button>}
    <details><summary>Aforo y apertura</summary>
     <form key={data.revision} className={css.form} onSubmit={ev=>{ev.preventDefault();const f=new FormData(ev.currentTarget);void run({action:'settings',capacity:Number(f.get('capacity')),paused:f.has('paused')})}}>
      <label>Máximo de personas, incluidos niños<input type="number" min={Math.max(family?2:1,summary.confirmed)} max={80} required name="capacity" defaultValue={data.capacity}/></label>
      <label className={css.check}><input type="checkbox" name="paused" defaultChecked={data.paused}/>Pausar inscripciones</label>
      <button disabled={busy}>Guardar ajustes</button>
     </form>
    </details>
    {['Solicitudes pendientes','Lista de espera','Confirmadas','Canceladas'].map((title,i)=>{
     const entries=data.entries.filter(e=>(e.status==='request'?summary.waiting.has(e.id)?1:0:e.status==='confirmed'?2:3)===i)
     return i===3?<details key={title}><summary>{title} · {entries.length}</summary>{entries.map(card)}</details>:<section key={title}><h2>{title} · {entries.length}</h2>{entries.map(card)}</section>
    })}
    <a href="/admin/experiencias/reales">Ver todos los talleres reales</a>
   </>}
  </div>
 </div></div>
}
