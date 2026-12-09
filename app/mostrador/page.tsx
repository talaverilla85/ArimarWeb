import type {Metadata} from 'next'
import MostradorInicio from './MostradorInicio'
export const metadata:Metadata={title:'Reservas · Mostrador AriMar',robots:{index:false,follow:false,noarchive:true}}
export const dynamic='force-dynamic'
export default function Page(){return <MostradorInicio/>}
