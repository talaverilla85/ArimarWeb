import Image from 'next/image'
import Link from 'next/link'
import {Suspense} from 'react'
import {siteConfig as site,getWhatsAppUrl} from '@/lib/siteConfig'
import GoogleReviewsSection from '@/components/GoogleReviewsSection'
import Today from './Today'
import s from './hoy.module.css'

const title='Comida casera para llevar en Playa de Arinaga | AriMar'
const description='Comer bien sin tener que cocinar. Consulta la carta de hoy y pide para recoger en Avda. Polizón, 67. Cocina 100 % sin gluten para todos.'
const flyer='/images/flyer-arimar.webp'
export const metadata={title,description,alternates:{canonical:'/hoy'},openGraph:{title,description,url:'https://arimarfoodlab.es/hoy',images:['https://arimarfoodlab.es'+flyer]}}
const dishes=[
 ['Pollo asado con papas','arimar-20261023-pollos-asados','Con sus papas y su jugo · 13 €'],
 ['Croquetas caseras','arimar-freiduria-pizarra','9 unidades · 7 €'],
 ['Arroz del día','arimar-20261023-arroz-negro','En la foto, arroz negro con gambas'],
 ['Pollo agridulce','arimar-20261023-pollo-agridulce-hero','Con piña y pimientos'],
 ['Poke de pollo','arimar-20261023-poke-pollo','Para llevar a la playa'],
 ['Platos del día','arimar-20261023-ropa-vieja','Guisos como nuestra ropa vieja']
]
function Order({children}:{children:string}){
 return <a className={s.order} href={site.pickupUrl}>{children}<span aria-hidden="true">→</span></a>
}
export default function HoyPage(){
 return <div className={s.page+' landing-hoy'}>
  <header className={s.hero}>
   <Link href="/" className={s.logo} aria-label="AriMar FoodLab · Inicio">
    <Image src={flyer} alt="AriMar FoodLab" width={1241} height={1749} sizes="(max-width: 760px) 100vw, 65vw" priority/>
   </Link>
   <div className={s.headline}>
    <h1>Comer bien sin<br/>tener que cocinar.</h1>
    <p>Comida casera para llevar en Playa de Arinaga.</p>
   </div>
   <figure className={s.feast}>
    <Image src={flyer} width={1241} height={1749} sizes="(max-width: 760px) 100vw, 65vw" priority alt="Poke, pollo asado con papas y arroz negro de AriMar"/>
   </figure>
   <div className={s.get}>
    <Order>Ver la carta y hacer mi pedido</Order>
    <div className={s.mark}>100 % sin gluten · Para todos</div>
    <a className={s.address} href={site.mapsUrl}>Avda. Polizón, 67 · Playa de Arinaga</a>
    <p>Todos los días de 11:30 a 16:00</p>
    <small><Today/></small>
   </div>
  </header>
  <section className={s.menu}>
   <h2>¿Qué comemos <em>hoy?</em></h2>
   <p>Estos son algunos de nuestros platos habituales. En la carta de hoy puedes comprobar los precios y qué queda para recoger.</p>
   <div className={s.grid}>
    {dishes.map(([name,file,detail])=><a href={site.pickupUrl} key={file}>
     <div><Image src={'/images/'+file+'.webp'} alt={file.includes('pizarra')?'Pizarra de sabores de croquetas de AriMar':''} fill sizes="(max-width:760px) 46vw, 360px"/></div>
     <h3>{name}</h3><span>{detail}</span>
    </a>)}
   </div>
   <Order>Descubrir toda la carta</Order>
  </section>
  <section className={s.plans}>
   <h2>Mucho más que una <em>casa de comidas</em></h2>
   <div className={s.duo}>
    <div className={s.daily}>
     <Image src="/images/arimar-20261023-vitrina-arimar.webp" alt="La vitrina de AriMar" width={1280} height={1024} sizes="(max-width:760px) 100vw, 48vw"/>
     <h3>Comida para llevar</h3>
     <p>Cocinamos cada día para que tú tengas más tiempo para disfrutar.</p>
     <a href={site.pickupUrl}>Elegir mi comida →</a>
    </div>
    <div className={s.classes}>
     <Image src="/images/experiencias/hero.jpg" alt="Taller de cocina en grupo" width={800} height={540} sizes="(max-width:760px) 100vw, 48vw"/>
     <h3>Experiencias AriMar</h3>
     <p>Talleres de cocina, experiencias gastronómicas y momentos para compartir.</p>
     <Link href="/experiencias">Descubrir experiencias →</Link>
    </div>
   </div>
   <div className={s.party}>
    <Image src="/images/arimar-20261023-costillas-asadas.webp" alt="Bandeja de costillas asadas para compartir" width={800} height={540} sizes="(max-width:760px) 100vw, 45vw"/>
    <div><h3>Celebraciones y encargos</h3><p>¿Tienes una reunión familiar, un cumpleaños o una celebración? Nosotros nos encargamos de la comida.</p>
    <a href={getWhatsAppUrl('Hola, AriMar. Me gustaría pedir presupuesto para una celebración. Fecha y número de personas: ')}>Solicitar presupuesto →</a>
    <Link href="/encargos">Ver encargos</Link></div>
   </div>
  </section>
  <section className={s.trust}>
   <h2>Una cocina <em>para todos.</em></h2>
   <p>En AriMar toda nuestra cocina es 100 % sin gluten. Queremos que todos puedan disfrutar de la misma comida, compartir y repetir.</p>
   <Link href="/sin-gluten-gran-canaria">Conoce nuestra cocina →</Link>
  </section>
  <Suspense fallback={null}><GoogleReviewsSection/></Suspense>
  <section className={s.visit}>
   <h2>Ven a conocernos</h2>
   <address>Avda. Polizón, 67 · Playa de Arinaga<br/>Todos los días de 11:30 a 16:00</address>
   <div><a href={'tel:+'+site.whatsappPhoneE164}>Llamar al 614 88 16 78</a><a href={getWhatsAppUrl()}>WhatsApp</a></div>
   <div><a href={site.instagramUrl}>Instagram</a><a href={site.facebookUrl}>Facebook</a></div>
   <div><a href={site.mapsUrl}>Cómo llegar →</a><Order>Hacer mi pedido</Order></div>
   <p>Tú disfruta, nosotros cocinamos.</p>
  </section>
  <div className={s.dock}><Order>Hacer mi pedido</Order></div>
 </div>
}
