import {adminConfigured,authenticated,session,passwordCorrect,validOrigin,body,fail,json} from '@/lib/navidadDb'
import {setAdminCookie,clearAdminCookie} from '@/lib/pataReservasAdmin'
export const dynamic='force-dynamic'
export async function GET(req:Request){return json({authenticated:authenticated(req)})}
export async function POST(req:Request){
 if(!validOrigin(req))return json({error:'Origen no autorizado'},403)
 if(!adminConfigured())return json({error:'Administrador no configurado'},503)
 try{const d=await body(req);if(typeof d.password!=='string'||!passwordCorrect(d.password.slice(0,512)))return json({error:'Contraseña incorrecta'},401)
 const r=session(json({authenticated:true}),true);setAdminCookie(r);return r}catch(e){return fail(e)}
}
export async function DELETE(req:Request){if(!validOrigin(req))return json({error:'Origen no autorizado'},403);const r=session(json({authenticated:false}),false);clearAdminCookie(r);return r}
