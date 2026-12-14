import Link from 'next/link'
import Image from 'next/image'
import {getWhatsAppUrl} from '@/lib/siteConfig'
import {isNavidadCampaignOpen,earliestNavidadPickup,NAVIDAD_LAST_DAY} from '@/lib/navidadSeason'
export const dynamic='force-dynamic'
const title='Encargos y celebraciones sin gluten en Playa de Arinaga | AriMar'
const description='Encarga pata asada o consulta un presupuesto para una comida familiar, un cumpleaños o una reunión de empresa en Gran Canaria.'
export const metadata={title,description,alternates:{canonical:'https://arimarfoodlab.es/encargos'},openGraph:{title,description,url:'https://arimarfoodlab.es/encargos'}}
export default function Encargos(){
 const seasonal=isNavidadCampaignOpen()&&earliestNavidadPickup()<=NAVIDAD_LAST_DAY
 return <div className="costa bg-[#faf7f0] px-4 pb-20 pt-28 text-[#173e39] md:pt-36">
  <div className="mx-auto max-w-6xl">
   <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#865e32]">Playa de Arinaga · 100 % sin gluten</p>
   <h1 className="mb-5 mt-4 font-serif text-5xl tracking-tight md:text-7xl">Encargos y celebraciones</h1>
   <p className="mb-8 max-w-2xl text-lg leading-relaxed">¿Cuántos se sientan a la mesa? Cuéntanos qué celebras y cuándo, y te ayudamos a elegir los platos y calcular las cantidades.</p>
   {seasonal&&<Link href="/navidad" className="mb-6 flex items-center justify-between gap-4 rounded-2xl bg-[#5b2030] px-6 py-5 font-semibold text-[#ffe8ae]">Descubre la carta de Navidad · Encargos con 7 días de antelación <span>→</span></Link>}
   <div className="grid gap-6 md:grid-cols-2">
    {[
     {title:'Pata asada canaria',image:'/images/arimar-20261023-pata-horno.webp',text:'¿Ya tienes fecha para la reunión? Consulta el tamaño de la pata, el precio y la disponibilidad para recogerla en AriMar.',cta:'Consultar pata asada',href:'/pata-asada-gran-canaria'},
     {title:'Comidas para grupos y catering',image:'/images/arimar-20261023-costillas-asadas.webp',text:'Desde unas bandejas de croquetas y tortilla para un cumpleaños hasta una comida de empresa. Preparamos un presupuesto según el número de personas y los platos que elijas.',cta:'Pedir presupuesto por WhatsApp',href:getWhatsAppUrl('Hola, AriMar. Me gustaría pedir presupuesto para una celebración.\nFecha y hora de recogida: \nNúmero de personas: \nPlatos que nos apetecen: ')}
    ].map(card=><article key={card.title} className="flex flex-col overflow-hidden rounded-t-[3rem] bg-[#f2e1c4]">
      <Image src={card.image} width={760} height={480} className="h-60 w-full object-cover" alt=""/>
      <div className="flex flex-1 flex-col items-start gap-4 p-6 md:p-8">
       <h2 className="font-serif text-3xl">{card.title}</h2>
       <p className="mb-3 leading-relaxed text-slate-700">{card.text}</p>
       <a href={card.href} className="mt-auto rounded-xl bg-[#17666d] px-5 py-3 font-semibold text-white hover:bg-[#104e54]">{card.cta} →</a>
      </div>
    </article>)}
   </div>
   <p className="mt-8">Recogida en <Link href="/contacto" className="font-semibold underline">Avenida Polizón 67, Playa de Arinaga</Link>. Consulta también <Link href="/carta" className="font-semibold underline">nuestra carta</Link>.</p>
  </div>
 </div>
}
