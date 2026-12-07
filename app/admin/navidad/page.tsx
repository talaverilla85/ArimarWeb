import type {Metadata} from 'next'
import NavidadAdmin from './NavidadAdmin'
export const metadata:Metadata={title:'Gestión de Navidad | AriMar',robots:{index:false,follow:false}}
export default function Page(){return <NavidadAdmin/>}
