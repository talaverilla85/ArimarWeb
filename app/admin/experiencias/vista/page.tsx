import type {Metadata} from 'next'
import Experiencias from '../Experiencias'
export const dynamic='force-dynamic'
export const metadata:Metadata={title:'AriMar Experiencias · Vista privada',robots:{index:false,follow:false,noarchive:true}}
export default function Page(){return <Experiencias preview/>}
