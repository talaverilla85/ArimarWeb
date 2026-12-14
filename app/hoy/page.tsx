import Image from 'next/image'
import Link from 'next/link'
import {Suspense} from 'react'
import {siteConfig as site,getWhatsAppUrl} from '@/lib/siteConfig'
import GoogleReviewsSection from '@/components/GoogleReviewsSection'
import {getGoogleReviews} from '@/lib/googleReviews'
import Rating from './Rating'
import Workshop from './Workshop'
import EventQuote from './EventQuote'
import Today from './Today'
import s from './hoy.module.css'

export const dynamic='force-dynamic'
const title='Comida para llevar, talleres y eventos en Playa de Arinaga | AriMar'
const description='Comer bien sin tener que cocinar. Descubre nuestra cocina 100 % sin gluten en Playa de Arinaga. Pide para recoger, apúntate a un taller o elige un menú para tu evento.'
const share='https://wa.me/?text='+encodeURIComponent('¿Qué te parece AriMar? En Playa de Arinaga preparan comida para llevar, organizan talleres y hacen menús para celebraciones. Todo sin gluten. https://arimarfoodlab.es/hoy')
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
 const reviews=getGoogleReviews().catch(()=>null)
 return <div className={s.page+' landing-hoy'}>
  <header className={s.hero}>
   <Link href="/" className={s.logo} aria-label="AriMar FoodLab · Inicio">
    <Image src={flyer} alt="AriMar FoodLab" width={1241} height={1749} sizes="(max-width: 760px) 100vw, 65vw" priority/>
   </Link>
   <div className={s.headline}>
    <h1>Comer bien sin<br/>tener que cocinar.</h1>
    <p>Comida para llevar, talleres de cocina y menús para tus celebraciones.</p>
   </div>
   <figure className={s.feast}>
    <Image src={flyer} width={1241} height={1749} sizes="(max-width: 760px) 100vw, 65vw" priority alt="Poke, pollo asado con papas y arroz negro de AriMar"/>
   </figure>
   <div className={s.get}>
    <Order>Ver la carta y hacer mi pedido</Order>
    <div className={s.score}><Suspense fallback={null}><Rating reviews={reviews}/></Suspense></div>
    <nav className={s.shortcuts} aria-label="Más propuestas de AriMar">
     <a href="#talleres">Ver talleres ↓</a><a href="#eventos">Organizar un evento ↓</a>
    </nav>
    <div className={s.mark}>100 % sin gluten · Para todos</div>
    <a className={s.address} href={site.mapsUrl}>Avda. Polizón, 67 · Playa de Arinaga</a>
    <p>Todos los días de 11:30 a 16:00</p>
    <small><Today/></small>
    <div className={s.keep}>
     <a href="/hoy/contacto" download="AriMar-FoodLab.vcf">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="7" r="4"/><path d="M2 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2M19 6v6m-3-3h6"/></svg>
      Guardar contacto
     </a>
     <a href={share} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="19" cy="19" r="3"/><path d="m8 11 8-5M8 13l8 5"/></svg>
      Compartir por WhatsApp
     </a>
    </div>
   </div>
  </header>
  <section className={s.menu}>
   <h2>¿Qué comemos <em>hoy?</em></h2>
   <p>Somos una casa de comidas y freiduría 100 % sin gluten en Playa de Arinaga. Puedes elegir en nuestra vitrina o pedir antes de venir. Estos son algunos de los platos que preparamos.</p>
   <div className={s.grid}>
    {dishes.map(([name,file,detail])=><a href={site.pickupUrl} key={file}>
     <div><Image src={'/images/'+file+'.webp'} alt={file.includes('pizarra')?'Pizarra de sabores de croquetas de AriMar':''} fill sizes="(max-width:760px) 46vw, 360px"/></div>
     <h3>{name}</h3><span>{detail}</span>
    </a>)}
   </div>
   <Order>Ver qué hay hoy y pedir</Order>
  </section>
  <section id="talleres" className={s.plans}>
   <div className={s.duo}>
    <Image src="/images/experiencias/hero.jpg" alt="Manos mezclando ingredientes en un taller de cocina" width={800} height={540} sizes="(max-width:760px) 100vw, 48vw"/>
    <div>
     <p className={s.label}>Experiencias AriMar</p>
     <h2>Ven a cocinar <em>con nosotros.</em></h2>
     <p>Ven en familia, con amigos o por tu cuenta. En nuestros talleres te pones el delantal, preparas recetas sin gluten y compartes mesa con el grupo.</p>
     <Suspense fallback={null}><Workshop/></Suspense>
     <Link href="/experiencias">Descubrir todos los talleres →</Link>
    </div>
   </div>
  </section>
  <section id="eventos" className={s.events}>
   <div className={s.party}>
    <figure className={s.corte}>
     <video controls playsInline preload="none" width="960" height="540" poster="/images/pata-asada-corte-portada.webp" aria-label="Cómo cortamos la pata asada de AriMar">
      <source src="/images/pata-asada-corte-arimar.mp4" type="video/mp4"/>
      <a href="/images/pata-asada-corte-arimar.mp4">Ver el vídeo del corte</a>
     </video>
     <figcaption>Así cortamos nuestra pata asada canaria.</figcaption>
     <Link href="/pata-asada-gran-canaria">Ver la pata y reservar fecha →</Link>
    </figure>
    <div>
     <p className={s.label}>Celebraciones y encargos</p>
     <h2>¿Qué vas a <em>celebrar?</em></h2>
     <p>Elige la ocasión. Te proponemos un menú para tu grupo, con cantidades y precio para recoger en AriMar.</p>
     <EventQuote/>
     <Link href="/encargos">Ver más opciones de encargo →</Link>
    </div>
   </div>
  </section>
  <section className={s.trust}>
   <div className={s.kitchen}>
    <Image src="/images/cocina-servicio.webp" alt="Preparando las raciones para llevar en la cocina" width={800} height={950} sizes="(max-width:760px) 90vw, 40vw"/>
    <div>
     <p className={s.label}>En nuestra cocina · Playa de Arinaga</p>
     <h2>Una cocina <em>para todos.</em></h2>
     <p>Cuando en una familia hay alguien celíaco, nos gusta que todos puedan pedir de la misma carta.</p>
     <p>Desde las croquetas hasta el postre, toda la cocina de AriMar es 100 % sin gluten. Si necesitas consultar otros alérgenos, pregúntanos antes de pedir.</p>
     <Link href="/nuestra-cocina">Así cocinamos en AriMar →</Link>
     <Link href="/sin-gluten-gran-canaria">Nuestra cocina sin gluten →</Link>
    </div>
   </div>
  </section>
  <Suspense fallback={null}><GoogleReviewsSection reviews={reviews}/></Suspense>
  <section className={s.visit}>
   <h2>Ven a conocernos</h2>
   <address>Avda. Polizón, 67 · Playa de Arinaga<br/>Todos los días de 11:30 a 16:00</address>
   <div><a href={'tel:+'+site.whatsappPhoneE164}>Llamar al 614 88 16 78</a><a href={getWhatsAppUrl()}>WhatsApp</a></div>
   <div><a href={site.instagramUrl}>Instagram</a><a href={site.facebookUrl}>Facebook</a></div>
   <div><a href={site.mapsUrl}>Cómo llegar →</a><Order>Hacer mi pedido</Order></div>
   <div><a href="/hoy/contacto" download="AriMar-FoodLab.vcf">Guardar AriMar en mis contactos</a></div>
   <p>Tú disfruta, nosotros cocinamos.</p>
  </section>
  <nav className={s.dock} aria-label="Accesos rápidos">
   <Order>Pedir comida</Order><a href="#talleres">Talleres</a><a href="#eventos">Eventos</a>
  </nav>
 </div>
}
