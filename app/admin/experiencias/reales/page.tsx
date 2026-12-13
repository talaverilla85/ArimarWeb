import Taller from '../../../taller-navidad/Taller'
import Agenda from './Agenda'
export const metadata={title:'Inscripciones reales · AriMar',robots:{index:false,follow:false}}
export default async function Page({searchParams}:{searchParams:Promise<{id?:string}>}){
 const {id}=await searchParams
 return id?<Taller key={id} admin eventId={id}/>:<Agenda/>
}
