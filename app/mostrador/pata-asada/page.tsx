import type {Metadata} from 'next'
import Link from 'next/link'
import PanelMostradorPata from './PanelMostradorPata'
export const metadata:Metadata={
 title:'Mostrador · Reservas pata asada | AriMar',
 robots:{index:false,follow:false,noarchive:true}
}
export const dynamic='force-dynamic'
export default function MostradorPataPage(){return <><div className="relative z-10 mx-auto max-w-5xl px-4 pt-24 -mb-20"><Link href="/mostrador" className="inline-flex min-h-11 items-center font-bold text-primary-700">← Inicio de reservas</Link></div><PanelMostradorPata/></>}
