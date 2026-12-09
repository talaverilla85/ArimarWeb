import type {Metadata} from 'next'
import NavidadCounter from './NavidadCounter'
export const metadata:Metadata={title:'Reserva Navidad · Mostrador AriMar',robots:{index:false,follow:false,noarchive:true}}
export const dynamic='force-dynamic'
export default function Page(){return <NavidadCounter/>}
