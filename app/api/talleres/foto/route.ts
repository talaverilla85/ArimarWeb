import {db,json} from '@/lib/navidadDb'
export const dynamic='force-dynamic'
export async function GET(req:Request){
 const id=new URL(req.url).searchParams.get('id')||''
 try{
  const [photo]=await db()`SELECT m.mime,encode(m.data,'base64') AS encoded FROM experiencias_demo_media m JOIN experiencias_reales r ON (r.data->'workshop'->>'image')=('/api/navidad/admin/experiencias/foto?id='||m.id::text) WHERE r.event_key=${id}`
  if(photo&&['image/jpeg','image/webp','image/png'].includes(photo.mime))return new Response(new Uint8Array(Buffer.from(photo.encoded,'base64')),{headers:{'Content-Type':photo.mime,'X-Content-Type-Options':'nosniff'}})
 }catch{}
 return json({error:'Foto no encontrada.'},404)
}
