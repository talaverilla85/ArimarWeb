import type {Metadata} from 'next'
import HistorialPedidos from './HistorialPedidos'

export const metadata:Metadata={
 title:'Histórico de pedidos · Mostrador AriMar',
 robots:{index:false,follow:false,noarchive:true}
}
export const dynamic='force-dynamic'

export default function Page(){return <HistorialPedidos/>}
