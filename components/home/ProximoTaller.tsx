import Link from 'next/link'
import {nextWorkshop} from '@/lib/agendaPublica'
import {workshopDate,euro} from '@/lib/tallerNavidad'

export default async function ProximoTaller(){
 const next=await nextWorkshop().catch(()=>undefined)
 const w=next?.w
 return <section aria-labelledby="taller-home" className="bg-white px-4 py-12 sm:px-6 md:py-16">
  <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl bg-[#f7f1e6] text-[#183f3b] md:grid-cols-2">
   <Link href={next?.href??'/experiencias'} aria-label={w?.title??'Ver AriMar Experiencias'} className="relative min-h-[240px] md:min-h-[380px]">
    <img src={next?.image??'/images/experiencias/hero.jpg'} loading="lazy" alt="" className="absolute inset-0 h-full w-full object-cover"/>
   </Link>
   <div className="flex min-w-0 flex-col justify-center gap-4 p-6 sm:p-10">
    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#865e32]">AriMar Experiencias · 100 % sin gluten</p>
    <h2 id="taller-home" className="break-words font-serif text-4xl leading-tight md:text-5xl">{w?.title??'Ven a cocinar con nosotros'}</h2>
    {w&&next?<><p className="font-semibold">{workshopDate(w.date)} · {w.time} h</p>
     <p className="line-clamp-3 break-words leading-relaxed">{w.description}</p>
     <p>{euro(w.price)} {w.familyExtra===undefined?'por persona':'por adulto y niño'} · {next.full?'Lista de espera':next.free===1?'Última plaza':next.free+' plazas disponibles'}</p></>:<p>Descubre los talleres de cocina en grupo que compartimos en Playa de Arinaga.</p>}
    <div className="flex flex-wrap items-center gap-5">
     {next&&<Link href={next.href} className="rounded-xl bg-[#17666d] px-5 py-3 font-semibold text-white hover:bg-[#104e54]">{next.full?'Apuntarme en espera':'Ver taller'} →</Link>}
     <Link href="/experiencias" className="font-semibold underline underline-offset-4">Todos los talleres</Link>
    </div>
   </div>
  </div>
 </section>
}
