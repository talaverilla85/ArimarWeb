import type {Metadata} from 'next'
import {catalog} from '@/lib/navidadDb'
import {isNavidadCampaignOpen} from '@/lib/navidadSeason'
import NavidadShop from './NavidadShop'

export const dynamic='force-dynamic'
const title='Menús de Navidad 2026 sin gluten en Gran Canaria | AriMar'
const description='Comida de Navidad 2026 para llevar 100% sin gluten en Gran Canaria. Elige entrantes, carnes, pescados, asados, guarniciones y postres. Encarga con 7 días de antelación por WhatsApp y recoge en Playa de Arinaga.'
const url='https://arimarfoodlab.es/navidad'
const photo='/images/arimar-20261023-costillas-asadas.webp'
type Props={searchParams:Promise<{vista?:string|string[]}>}
const isPreview=(vista:string|string[]|undefined)=>(Array.isArray(vista)?vista[0]:vista)==='previa'
export async function generateMetadata({searchParams}:Props):Promise<Metadata>{
 if(isPreview((await searchParams).vista))return {title:'Vista previa privada de Navidad | AriMar',robots:{index:false,follow:false},alternates:{canonical:url}}
 if(!isNavidadCampaignOpen())return {title:'Campaña de Navidad 2026 finalizada | AriMar',robots:{index:false,follow:true},alternates:{canonical:url}}
 return {title,description,alternates:{canonical:url},robots:{index:true,follow:true},openGraph:{title,description,url,type:'website',locale:'es_ES',images:[{url:photo,alt:'Costillas asadas de AriMar'}]},twitter:{card:'summary_large_image',title,description,images:[photo]}}
}
export default async function Page({searchParams}:Props){
 const preview=isPreview((await searchParams).vista)
 // The public menu is server-rendered so the current headings, dishes and prices are crawlable.
 // Preview still uses its authenticated API and never passes private data to public HTML.
 let initialCatalog=null
 if(!preview){try{initialCatalog=await catalog()}catch{}}
 return <NavidadShop initialCatalog={initialCatalog} initialPreview={preview}/>
}

