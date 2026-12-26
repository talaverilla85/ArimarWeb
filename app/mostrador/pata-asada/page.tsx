import type {Metadata} from 'next'
import Link from 'next/link'
import PanelMostradorPata from './PanelMostradorPata'
export const metadata:Metadata={
 title:'Mostrador · Reservas pata asada | AriMar',
 robots:{index:false,follow:false,noarchive:true}
}
export const dynamic='force-dynamic'
export default function MostradorPataPage(){return <><div className="relative z-10 mx-auto max-w-5xl px-4 pt-24 -mb-20"><div className="flex flex-wrap items-center justify-between gap-3"><Link href="/mostrador" className="inline-flex min-h-11 items-center font-bold text-primary-700">← Inicio de reservas</Link><Link href="/mostrador/historial" className="inline-flex min-h-11 items-center rounded-xl border border-primary-300 bg-white px-4 font-bold text-primary-700">🧾 Histórico e imprimir tickets</Link></div></div><PanelMostradorPata/></>}
