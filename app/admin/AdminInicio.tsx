'use client'
import {useEffect,useRef,useState,type FormEvent} from 'react'
import Link from 'next/link'
import InstallAdmin from './InstallAdmin'

const endpoint='/api/pata-asada/admin/session'
async function session(method='GET',password?:string){
 const response=await fetch(endpoint,{method,credentials:'same-origin',cache:'no-store',...(password!==undefined?{headers:{'Content-Type':'application/json'},body:JSON.stringify({password})}:{})})
 const data=await response.json()
 if(!response.ok)throw Error(data.error||'No se pudo comprobar el acceso')
 if(method==='GET'&&data.authenticated===true){const other=await fetch('/api/navidad/admin/session',{cache:'no-store',credentials:'same-origin'});if(!other.ok)return false;return (await other.json()).authenticated===true}
 return data.authenticated===true
}

export default function AdminInicio(){
 const [authenticated,setAuthenticated]=useState<boolean|null>(null)
 const [password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const generation=useRef(0),working=useRef(false)
 useEffect(()=>{
  let active=true
  async function check(){
   if(working.current)return
   const id=++generation.current
   try{const valid=await session();if(active&&id===generation.current)setAuthenticated(valid)}
   catch{if(active&&id===generation.current)setAuthenticated(false)}
  }
  void check()
  const onVisible=()=>{if(document.visibilityState==='visible')void check()}
  window.addEventListener('focus',check)
  window.addEventListener('pageshow',check)
  document.addEventListener('visibilitychange',onVisible)
  const timer=window.setInterval(check,60000)
  return()=>{active=false;generation.current++;window.removeEventListener('focus',check);window.removeEventListener('pageshow',check);document.removeEventListener('visibilitychange',onVisible);window.clearInterval(timer)}
 },[])
 async function login(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(working.current)return
  working.current=true;generation.current++;setBusy(true);setError('')
  try{if(!await session('POST',password))throw Error('No se pudo iniciar sesión');setPassword('');setAuthenticated(true)}
  catch(e){setError((e as Error).message);setAuthenticated(false)}
  finally{working.current=false;setBusy(false)}
 }
 async function logout(){
  if(working.current)return
  working.current=true;generation.current++;setBusy(true);setError('')
  try{await session('DELETE');setPassword('');setAuthenticated(false)}
  catch(e){setError((e as Error).message)}
  finally{working.current=false;setBusy(false)}
 }
 if(authenticated===null)return <section className="mx-auto max-w-lg px-4 pb-20 pt-32 text-center" role="status">Comprobando acceso al administrador…</section>
 if(!authenticated)return <section className="mx-auto max-w-lg px-4 pb-20 pt-28 sm:pt-32">
  <form onSubmit={login} className="rounded-3xl border bg-white p-6 shadow-sm sm:p-8">
   <p className="text-xs font-bold uppercase tracking-widest text-primary-700">AriMar · Administración</p>
   <h1 className="mt-3 text-3xl font-black">Acceso al administrador</h1>
   <p className="mt-3 text-sm text-slate-600">Introduce la contraseña habitual para gestionar las reservas.</p>
   <label className="mt-5 block text-sm font-bold">Contraseña de administrador<input type="password" autoComplete="current-password" required maxLength={512} value={password} onChange={e=>setPassword(e.target.value)} disabled={busy} className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-4 py-3 text-base"/></label>
   <button type="submit" disabled={busy} className="mt-5 min-h-14 w-full rounded-xl bg-[#17666d] px-4 py-3 font-bold text-white disabled:opacity-50">{busy?'Comprobando…':'Acceder al administrador'}</button>
   {error&&<p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
  </form>
  <InstallAdmin/>
 </section>
 return <section className="mx-auto max-w-5xl px-4 pb-20 pt-28 sm:pt-32">
 <div className="mb-4 flex justify-end"><button type="button" disabled={busy} onClick={logout} className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 font-bold text-slate-700 disabled:opacity-50">Cerrar sesión</button></div>{error&&<p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-center text-rose-800">{error}</p>}
 <p className="text-center text-xs font-bold uppercase tracking-widest text-primary-700">AriMar · Administración</p>
 <h1 className="mt-2 text-center text-3xl font-black sm:text-4xl">¿Qué quieres gestionar?</h1>
 <p className="mt-3 text-center text-slate-600">Elige el panel de gestión de reservas.</p>
 <div className="mt-8 grid gap-5 md:grid-cols-2">
 <Link href="/admin/pata-asada" className="flex min-h-[220px] flex-col justify-between rounded-3xl bg-[#17666d] p-7 text-white shadow-lg transition hover:bg-[#12545a] focus-visible:ring-4 focus-visible:ring-amber-400"><span className="text-4xl" aria-hidden="true">🍖</span><div><h2 className="text-3xl font-black">Pata asada</h2><p className="mt-2 text-white/90">Disponibilidad, reservas, cobros y recogidas.</p></div><span className="mt-4 font-bold">Acceder →</span></Link>
 <Link href="/admin/navidad" className="flex min-h-[220px] flex-col justify-between rounded-3xl border border-[#d6b46f] bg-[#f3e1e7] p-7 text-[#63364a] shadow-lg transition hover:bg-[#ecd2dc] focus-visible:ring-4 focus-visible:ring-amber-400"><span className="text-4xl" aria-hidden="true">🎄</span><div><h2 className="text-3xl font-black">Navidad</h2><p className="mt-2 text-[#63364a]">Reservas, anticipos, producción de cocina y catálogo.</p></div><span className="mt-4 font-bold text-[#63364a]">Acceder →</span></Link>
 <Link href="/admin/taller-navidad" className="flex flex-col gap-2 rounded-3xl bg-[#155d54] p-7 text-white md:col-span-2"><span className="text-xs font-black uppercase tracking-widest">17 de diciembre · Inscripciones reales</span><h2 className="text-2xl font-black">Dulces navideños en familia</h2><span>Añadir confirmados y revisar solicitudes →</span></Link>
 <Link href="/admin/experiencias" className="flex min-h-[220px] flex-col justify-between rounded-3xl border border-[#d6b46f] bg-[#f2e6cf] p-7 text-[#65492b] shadow-lg transition hover:bg-[#ecddbf] focus-visible:ring-4 focus-visible:ring-amber-400 md:col-span-2"><span className="text-xs font-black uppercase tracking-widest">Laboratorio privado · Demo</span><div><h2 className="text-3xl font-black">AriMar Experiencias</h2><p className="mt-2">Talleres, convocatorias, inscripciones, opiniones y rentabilidad.</p></div><span className="mt-4 font-bold">Acceder →</span></Link>
 </div>
 <InstallAdmin/>
 </section>
}
