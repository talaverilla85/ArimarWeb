import {catalog,book,body,date,fail,json,validOrigin,notifyBooking} from '@/lib/navidadDb'
export const dynamic='force-dynamic'
export async function GET(req:Request){
 try{const d=new URL(req.url).searchParams.get('date');return json(await catalog(d?date(d):null))}catch(e){return fail(e)}
}
export async function POST(req:Request){
 if(!validOrigin(req))return json({error:'Origen no autorizado'},403)
 try{const input=await body(req);const result=await book(req,input);await notifyBooking(result,String(input.date),String(input.slot));return json(result,201)}catch(e){return fail(e)}
}
