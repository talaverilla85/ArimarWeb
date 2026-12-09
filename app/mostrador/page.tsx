import type {Metadata} from 'next'
import Link from 'next/link'
export const metadata:Metadata={title:'Reservas · Mostrador AriMar',robots:{index:false,follow:false,noarchive:true}}
export default function Page(){return <section className="mx-auto max-w-5xl px-4 pb-20 pt-28 sm:pt-32">
 <p className="text-center text-xs font-bold uppercase tracking-widest text-primary-700">AriMar · Equipo de mostrador</p>
 <h1 className="mt-2 text-center text-3xl font-black sm:text-4xl">¿Qué quieres reservar?</h1>
 <p className="mt-3 text-center text-slate-600">Elige el tipo de encargo para atender al cliente.</p>
 <div className="mt-8 grid gap-5 md:grid-cols-2">
 <Link href="/mostrador/pata-asada" className="flex min-h-[220px] flex-col justify-between rounded-3xl bg-[#17666d] p-7 text-white shadow-lg transition hover:bg-[#12545a] focus-visible:ring-4 focus-visible:ring-amber-400"><span className="text-4xl" aria-hidden="true">🍖</span><div><h2 className="text-3xl font-black">Reserva de pata</h2><p className="mt-2 text-white/90">Calendario y reservas de pata asada.</p></div><span className="mt-4 font-bold">Acceder →</span></Link>
 <Link href="/mostrador/navidad" className="flex min-h-[220px] flex-col justify-between rounded-3xl border border-[#d6b46f] bg-[#702536] p-7 text-white shadow-lg transition hover:bg-[#56202b] focus-visible:ring-4 focus-visible:ring-amber-400"><span className="text-4xl" aria-hidden="true">🎄</span><div><h2 className="text-3xl font-black">Reserva Navidad</h2><p className="mt-2 text-white/90">Confecciona el menú, registra el 50 % e imprime el justificante.</p></div><span className="mt-4 font-bold text-[#f3d996]">Acceder →</span></Link>
 </div>
 </section>}
