import {notFound} from 'next/navigation'
import Taller from '../../taller-navidad/Taller'
import {db} from '@/lib/navidadDb'
import type {Workshop} from '@/lib/tallerNavidad'
export const dynamic='force-dynamic'
type Props={params:Promise<{id:string}>}
async function details(id:string){
 if(!/^curso-[a-zA-Z0-9-]{1,80}$/.test(id))return
 const [row]=await db()`SELECT data->'workshop' AS info FROM experiencias_reales WHERE event_key=${id}`
 return row?.info as Workshop|undefined
}
export async function generateMetadata({params}:Props){
 const {id}=await params,w=await details(id)
 if(!w)return {}
 const title=w.title+' · AriMar Experiencias'
 const description=w.description.slice(0,170)
 const image=w.image.startsWith('/images/')?w.image:'/api/talleres/foto?id='+id
 return {title,description,robots:{index:false,follow:false},openGraph:{title,description,url:'https://arimarfoodlab.es/experiencias/'+id,images:['https://arimarfoodlab.es'+image]}}
}
export default async function Page({params}:Props){
 const {id}=await params,w=await details(id)
 if(!w)notFound()
 return <Taller eventId={id} info={w}/>
}
