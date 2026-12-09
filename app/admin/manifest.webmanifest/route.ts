import {NextResponse} from 'next/server'
export const dynamic='force-static'
export function GET(){return NextResponse.json({
 id:'/admin',name:'AriMar · Gestión de reservas',short_name:'AriMar Reservas',description:'Administración de reservas de pata asada y Navidad.',
 start_url:'/admin',scope:'/admin',display:'standalone',orientation:'any',background_color:'#f7f2ec',theme_color:'#17666D',lang:'es',
 icons:[{src:'/admin/app-icon?size=192',sizes:'192x192',type:'image/png',purpose:'any'},{src:'/admin/app-icon?size=512',sizes:'512x512',type:'image/png',purpose:'any maskable'}]
},{headers:{'Content-Type':'application/manifest+json','Cache-Control':'public, max-age=300'}})}
