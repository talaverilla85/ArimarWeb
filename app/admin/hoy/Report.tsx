'use client'
import {useEffect,useState} from 'react'
import {canaryDate} from '@/lib/navidadSeason'
type Row={day:string,views:number,browsers:number}
const back=(day:string,n:number)=>new Date(Date.parse(day)-n*86400000).toISOString().slice(0,10)
export default function Report(){
 const today=canaryDate()
 const [from,start]=useState(back(today,6)),[to,end]=useState(today)
 const [report,set]=useState<{total:Row,days:Row[]}>(),[error,warn]=useState('')
 useEffect(()=>{
  let live=true
  set(undefined);warn('')
  fetch('/api/navidad/admin/hoy?from='+from+'&to='+to,{cache:'no-store'}).then(async r=>{
   const data=await r.json()
   if(!r.ok)throw Error(data.error)
   if(live)set(data)
  }).catch(e=>{if(live)warn(e.message)})
  return ()=>{live=false}
 },[from,to])
 return <div className="mx-auto max-w-2xl px-4 pb-20 pt-32 text-[#164c46]">
  <a className="underline" href="/admin">← Administración</a>
  <h1 className="my-5 font-serif text-4xl">Visitas a /hoy</h1>
  <div className="flex flex-wrap gap-3">
   <label>Desde<input className="block rounded-lg border p-2" type="date" min={back(today,89)} max={today} value={from} onChange={e=>start(e.target.value)}/></label>
   <label>Hasta<input className="block rounded-lg border p-2" type="date" min={from} max={today} value={to} onChange={e=>end(e.target.value)}/></label>
  </div>
  {report?<><div className="my-6 flex flex-wrap gap-6 rounded-xl bg-[#164c46] p-5 text-white">
    <p>Visitas<strong className="block text-3xl">{report.total.views}</strong></p>
    <p>Navegadores únicos<strong className="block text-3xl">{report.total.browsers}</strong></p>
  </div>
  {report.days.length?<table className="w-full text-right"><thead><tr><th className="text-left">Día</th><th>Visitas</th><th>Únicos</th></tr></thead>
  <tbody>{report.days.map(d=><tr key={d.day} className="border-t"><td className="py-2 text-left">{d.day.split('-').reverse().join('/')}</td><td>{d.views}</td><td>{d.browsers}</td></tr>)}</tbody></table>:<p>Sin visitas registradas en estas fechas.</p>}</>:<p className="py-6" role="status">{error||'Consultando…'}</p>}
  <p className="mt-6 text-sm">Hora canaria · Últimos 90 días. Cada apertura con consentimiento cuenta como visita. Un navegador puede repetir en varios días y contar una sola vez en el total. Incluye cualquier acceso a /hoy, también enlaces compartidos y búsquedas.</p>
 </div>
}
