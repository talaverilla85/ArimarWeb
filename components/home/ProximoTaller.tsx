import Link from 'next/link'
import {nextWorkshop} from '@/lib/agendaPublica'
import {workshopDate,euro} from '@/lib/tallerNavidad'

export default async function ProximoTaller(){
 const next=await nextWorkshop().catch(()=>undefined)
 const w=next?.w
 return <section aria-labelledby="taller-home" className="bg-[#134c48] text-[#fff5dd]">
  <div className="mx-auto grid max-w-[1600px] overflow-hidden md:grid-cols-2">
   <Link href={next?.href??'/experiencias'} aria-label={w?.title??'Ver AriMar Experiencias'} className="relative min-h-[260px] md:min-h-[380px]">
    <img src={next?.image??'/images/experiencias/hero.jpg'} loading="lazy" alt="" className="absolute inset-0 h-full w-full object-cover"/>
   </Link>
   <div className="flex min-w-0 flex-col justify-center gap-4 p-6 sm:p-12 lg:p-20">
    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#f6cc89]">AriMar Experiencias · 100 % sin gluten</p>
    <h2 id="taller-home" className="break-words font-serif text-4xl leading-tight md:text-5xl">{w?.title??'Ven a cocinar con nosotros'}</h2>
    {w&&next?<><p className="font-semibold">{workshopDate(w.date)} · {w.time} h</p>
     <p className="line-clamp-3 break-words leading-relaxed">{w.description}</p>
     <p>{euro(w.price)} {w.familyExtra===undefined?'por persona':'por adulto y niño'} · {next.full?'Lista de espera':next.free===1?'Última plaza':next.free+' plazas disponibles'}</p></>:<p>Descubre los talleres de cocina en grupo que compartimos en Playa de Arinaga.</p>}
    <div className="flex flex-wrap items-center gap-5">
     {next&&<Link href={next.href} className="rounded-xl bg-[#ffdf9a] text-[#173e39] px-5 py-3 font-semibold text-white hover:bg-[#fff2cd]">{next.full?'Apuntarme en espera':'Ver taller'} →</Link>}
     <Link href="/experiencias" className="font-semibold underline underline-offset-4">Todos los talleres</Link>
    </div>
   </div>
  </div>
 </section>
}
