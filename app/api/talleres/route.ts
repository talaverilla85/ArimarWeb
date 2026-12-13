import {register} from '@/lib/tallerRegistro'
export const dynamic='force-dynamic'
function handle(req:Request){return register(req,false,new URL(req.url).searchParams.get('id')||'')}
export {handle as GET,handle as POST}
