import {authenticated,validOrigin,db,json} from '@/lib/navidadDb'
import {randomUUID} from 'node:crypto'
export const dynamic='force-dynamic'
const headers={'Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff'}
export async function GET(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión'},401)
 const id=new URL(req.url).searchParams.get('id')||''
 if(!/^[a-f0-9-]{36}$/i.test(id))return json({error:'No encontrada'},404)
 try{const rows=await db()`SELECT mime,encode(data,'base64') AS encoded FROM experiencias_demo_media WHERE id=${id}::uuid`;if(!rows.length)return json({error:'No encontrada'},404);return new Response(new Uint8Array(Buffer.from(rows[0].encoded,'base64')),{headers:{...headers,'Content-Type':rows[0].mime}})}catch{return json({error:'No encontrada'},404)}
}
export async function POST(req:Request){
 if(!authenticated(req))return json({error:'Inicia sesión'},401)
 if(!validOrigin(req))return json({error:'Origen no autorizado'},403)
 try{
 const len=Number(req.headers.get('content-length')||0);if(len>2200000)return json({error:'Máximo 2 MB por foto.'},413)
 const form=await req.formData(),file=form.get('photo')
 if(!file||typeof file==='string'||file.size<12||file.size>2097152)return json({error:'Selecciona una fotografía de hasta 2 MB.'},400)
 const b=Buffer.from(await file.arrayBuffer());let mime=''
 if(b[0]===255&&b[1]===216&&b[2]===255)mime='image/jpeg'
 else if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))mime='image/png'
 else if(b.toString('ascii',0,4)==='RIFF'&&b.toString('ascii',8,12)==='WEBP')mime='image/webp'
 if(!mime||mime!==file.type)return json({error:'Formato admitido: JPG, PNG o WebP.'},400)
 const id=randomUUID(),rows=await db()`INSERT INTO experiencias_demo_media(id,mime,data) SELECT ${id}::uuid,${mime},decode(${b.toString('base64')},'base64') WHERE (SELECT count(*) FROM experiencias_demo_media)<40 RETURNING id`
 if(!rows.length)return json({error:'Límite de 40 imágenes de prueba alcanzado.'},409)
 return json({url:'/api/navidad/admin/experiencias/foto?id='+id})
 }catch{return json({error:'No se pudo subir la foto.'},503)}
}
