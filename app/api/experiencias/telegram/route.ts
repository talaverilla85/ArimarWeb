import {webhook} from '@/lib/telegramGestion'
export const dynamic='force-dynamic'
export async function POST(req:Request){
 try{return new Response(null,{status:await webhook(req)?200:403})}
 catch{return new Response(null,{status:503})}
}
