import type {Metadata} from 'next'
import AdminInicio from './AdminInicio'
export const metadata:Metadata={title:'Administración de reservas | AriMar',robots:{index:false,follow:false,noarchive:true}}
export const dynamic='force-dynamic'
export default function Page(){return <AdminInicio/>}
