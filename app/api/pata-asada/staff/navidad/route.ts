import {counterCatalog,saveCounter} from '@/lib/navidadCounterSave'
import {json} from '@/lib/navidadDb'
import {staffAuthenticated as authenticated} from '@/lib/pataReservasStaff'
export const dynamic='force-dynamic'
export async function GET(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión'},401)
 return counterCatalog()
}
export async function POST(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión'},401)
 return saveCounter(req,false)
}
