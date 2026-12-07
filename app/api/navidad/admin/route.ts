import {adminData,authenticated,book,body,fail,json,saveAdmin,validOrigin} from '@/lib/navidadDb'
export const dynamic='force-dynamic'
export async function GET(req:Request){if(!authenticated(req))return json({error:'Inicia sesión'},401);try{return json(await adminData())}catch(e){return fail(e)}}
export async function POST(req:Request){
 if(!validOrigin(req))return json({error:'Origen no autorizado'},403)
 if(!authenticated(req))return json({error:'Inicia sesión'},401)
 try{const d=await body(req);if(d.action==='manual')return json(await book(req,d,true),201);await saveAdmin(d);return json({ok:true})}catch(e){return fail(e)}
}
