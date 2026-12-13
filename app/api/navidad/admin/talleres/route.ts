import {register} from '@/lib/tallerRegistro'
import {publish} from '@/lib/tallerPublicacion'
export const dynamic='force-dynamic'
function handle(req:Request){
 const id=new URL(req.url).searchParams.get('id')
 return id===null?publish(req):register(req,true,id)
}
export {handle as GET,handle as POST}
