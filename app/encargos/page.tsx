import type { Metadata } from 'next'
import {Suspense} from 'react'
import GoogleReviewsSection from '@/components/GoogleReviewsSection'
import EventQuote from '../hoy/EventQuote'
import s from './encargos.module.css'
import Image from 'next/image'
import Link from 'next/link'
import { getWhatsAppUrl, siteConfig } from '@/lib/siteConfig'
import {
  isNavidadCampaignOpen,
  earliestNavidadPickup,
  NAVIDAD_LAST_DAY,
} from '@/lib/navidadSeason'

// La campaña de Navidad se muestra solo mientras se admitan encargos.
export const dynamic = 'force-dynamic'

const pagePath = '/encargos'
const pageUrl = 'https://arimarfoodlab.es/encargos'
const mainImage = '/images/arimar-20261023-costillas-asadas.webp'

export const metadata: Metadata = {
  title: 'Catering sin gluten en Gran Canaria para recoger | AriMar',
  description:
    'Catering en Gran Canaria para cumpleaños, comuniones y eventos: asados, picoteo y comida casera 100 % sin gluten. Presupuesto y recogida en Playa de Arinaga.',
  alternates: { canonical: pagePath },
  openGraph: {
    title: 'Catering sin gluten en Gran Canaria para recoger | AriMar',
    description:
      'Catering para llevar en Gran Canaria: comida casera 100 % sin gluten para cumpleaños, comuniones y eventos. Preparación por encargo y recogida en AriMar.',
    url: pageUrl,
    type: 'website',
    locale: 'es_ES',
    images: [
      {
        url: mainImage,
        alt: 'Costillas asadas de AriMar para compartir en una celebración',
      },
    ],
  },
}

const tipoEventos = [
  {
    numero: '01',
    titulo: 'Cumpleaños y reuniones familiares',
    texto:
      'Picoteo para compartir, comida casera para el almuerzo o varias elaboraciones para que cada invitado elija.',
  },
  {
    numero: '02',
    titulo: 'Comuniones, bautizos y celebraciones',
    texto:
      'Preparamos comida por encargo para celebraciones en casa, en un local o en una finca: tú recoges y organizas el encuentro.',
  },
  {
    numero: '03',
    titulo: 'Reuniones de empresa y asociaciones',
    texto:
      'Una comida de equipo, una reunión de trabajo o un encuentro de grupo. Cuéntanos cuántas personas sois y qué tipo de comida necesitáis.',
  },
  {
    numero: '04',
    titulo: 'Comidas con amigos y fechas especiales',
    texto:
      'Para esos días en los que se juntan más personas de lo habitual y quieres disfrutar de la mesa sin pasarte la mañana cocinando.',
  },
] as const

const referencias = [
  {
    numero: '01',
    categoria: 'Para empezar y compartir',
    nombre: 'Picoteo y fritos caseros',
    texto:
      'Croquetas caseras, fingers de pollo crujiente, tortillas y otras elaboraciones que funcionan muy bien para compartir. La selección y las cantidades se confirman al preparar el presupuesto.',
    image: '/images/arimar-freiduria-pollo-kentucky.webp',
    alt: 'Fingers de pollo crujiente preparados en la freiduría sin gluten de AriMar',
    href: '/freiduria-sin-gluten-gran-canaria',
    enlace: 'Conocer nuestra freiduría',
  },
  {
    numero: '02',
    categoria: 'El centro de la mesa',
    nombre: 'Asados para reunir a todos',
    texto:
      'Pata asada canaria entera por encargo, costillas y otras propuestas según disponibilidad. Nuestra pata asada entera se ofrece a 90 €.',
    image: '/images/arimar-20261023-pata-horno.webp',
    alt: 'Pata asada canaria real de AriMar durante su elaboración en el horno',
    href: '/pata-asada-gran-canaria',
    enlace: 'Ver nuestra pata asada',
  },
  {
    numero: '03',
    categoria: 'Para un buen almuerzo',
    nombre: 'Platos caseros para grupos',
    texto:
      'Ropa vieja, guisos, arroces y recetas de nuestra cocina. Adaptamos la propuesta al número de comensales y a lo que podamos elaborar para esa fecha.',
    image: '/images/arimar-20261023-ropa-vieja.webp',
    alt: 'Ropa vieja canaria de AriMar con garbanzos y carne',
    href: '/carta',
    enlace: 'Descubrir nuestra carta',
  },
] as const

const pasos = [
  {
    numero: '01',
    titulo: 'Cuéntanos qué celebras',
    texto:
      'Escríbenos por WhatsApp con el tipo de evento, la fecha y el número aproximado de adultos y niños.',
  },
  {
    numero: '02',
    titulo: 'Elegimos la comida',
    texto:
      'Te orientamos con los platos, las cantidades y las opciones disponibles. Te facilitamos un presupuesto personalizado.',
  },
  {
    numero: '03',
    titulo: 'Recoge y disfruta',
    texto:
      'Cuando confirmemos el pedido y la hora, vienes a buscarlo a AriMar, en Playa de Arinaga. Tú te ocupas de la celebración.',
  },
] as const

const dudas = [
  {
    pregunta: '¿Ofrecéis catering para cumpleaños, comuniones y eventos en Gran Canaria?',
    respuesta:
      'Sí. AriMar ofrece catering de comida casera 100 % sin gluten para recoger, por encargo para cumpleaños, comuniones, bautizos, reuniones familiares y eventos de empresa. Lo recoges en el local de Playa de Arinaga; no ofrecemos entrega, montaje ni servicio en el lugar del evento.',
  },
  {
    pregunta: '¿Toda la comida para eventos es sin gluten?',
    respuesta:
      'Sí. Nuestra cocina y nuestra carta son 100 % sin gluten. También facilitamos información sobre los ingredientes y otros alérgenos para que puedas consultarlos antes de confirmar el pedido.',
  },
  {
    pregunta: '¿Entregáis el catering en una finca, una casa o un local?',
    respuesta:
      'Actualmente la comida se recoge en AriMar, Avenida Polizón 67, Playa de Arinaga. No incluimos transporte, montaje de bufé, alquiler de menaje ni personal de sala en este servicio.',
  },
  {
    pregunta: '¿Puedo encargar comida para 20, 40 u 80 personas?',
    respuesta:
      'Puedes consultarnos para grupos de diferentes tamaños. Valoramos cada encargo según el número de comensales, los platos, la fecha y nuestra capacidad de producción. No confirmamos un pedido hasta verificar su disponibilidad.',
  },
  {
    pregunta: '¿Tenéis bandejas de comida, picoteo y platos para compartir?',
    respuesta:
      'Podemos preparar raciones y elaboraciones para compartir, como croquetas, fingers, tortillas, asados o platos caseros, según disponibilidad. La presentación, los envases, las cantidades y el presupuesto se acuerdan al hacer el encargo.',
  },
  {
    pregunta: '¿Cuánto cuesta el catering para llevar?',
    respuesta:
      'No ofrecemos un precio único por persona: depende del menú, las cantidades y el tipo de celebración. Cuéntanos cuántos sois y qué os gustaría comer para que podamos preparar un presupuesto. La pata asada canaria entera tiene un precio de 90 €.',
  },
  {
    pregunta: '¿Con cuánta antelación tengo que reservar?',
    respuesta:
      'Lo mejor es escribirnos lo antes posible, especialmente para comuniones, fines de semana y grupos numerosos. Te confirmaremos la antelación necesaria y la posibilidad de recoger el pedido en la fecha solicitada.',
  },
  {
    pregunta: '¿Dónde se recoge la comida para celebraciones?',
    respuesta:
      'En AriMar, Avenida Polizón 67, Playa de Arinaga (Agüimes, Gran Canaria), a la hora de recogida acordada. Puedes venir desde Vecindario, Ingenio, Telde u otros municipios, pero no realizamos entregas a domicilio.',
  },
] as const

const mensajePresupuesto = [
  'Hola, AriMar. Quiero pedir presupuesto de catering para recoger para una celebración.',
  '',
  'Tipo de evento (cumpleaños, comunión, bautizo, reunión de empresa, etc.):',
  'Fecha de la celebración:',
  'Número de adultos y niños:',
  'Platos o tipo de comida que nos gustaría:',
  'Hora aproximada de recogida:',
  'Otras observaciones:',
].join('\n')

const urlPresupuesto = getWhatsAppUrl(mensajePresupuesto)

export default function Encargos() {
  const campanaNavidad =
    isNavidadCampaignOpen() && earliestNavidadPickup() <= NAVIDAD_LAST_DAY

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: 'es-ES',
    mainEntity: dudas.map(({ pregunta, respuesta }) => ({
      '@type': 'Question',
      name: pregunta,
      acceptedAnswer: { '@type': 'Answer', text: respuesta },
    })),
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'AriMar',
        item: 'https://arimarfoodlab.es/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Encargos y catering para llevar',
        item: pageUrl,
      },
    ],
  }

  return (
    <div className={s.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className={s.hero}>
        <div className={s.copy}>
          <p className={s.label}>Catering sin gluten · Para recoger en Playa de Arinaga</p>
          <h1>Nosotros cocinamos,<br/><em>tú celebras.</em></h1>
          <p><strong>Catering para llevar en Gran Canaria.</strong> Preparamos comida casera 100 % sin gluten para cumpleaños, comuniones, bautizos y eventos de empresa. Eliges los platos con nosotros, recoges tu pedido en AriMar, Playa de Arinaga, y disfrutas de tu gente. Sin reparto ni servicio de camareros.</p>
          <div className={s.actions}>
            <a className={s.button} href="#presupuesto">Pedir presupuesto →</a>
            <a href="#que-preparamos">Ver platos ↓</a>
          </div>
          {campanaNavidad && <Link className={s.season} href="/navidad">¿Celebras la Navidad? Ver la carta de fiestas →</Link>}
        </div>
        <figure className={s.spread}>
          <Image fill priority sizes="(max-width: 760px) 100vw, 52vw" src={mainImage} alt="Costillas asadas de AriMar para compartir"/>
          <div><Image fill sizes="(max-width: 760px) 34vw, 18vw" src="/images/arimar-20261023-arroz-negro.webp" alt="Arroz negro de nuestra cocina"/></div>
        </figure>
      </section>
      <section className={s.food} id="que-preparamos">
        <p className={s.label}>Ideas para tu menú</p>
        <h2>¿Qué ponemos en la mesa?</h2>
        <p>Un catering de comida casera para compartir: bandejas de picoteo, croquetas, fingers, pata asada y platos para grupos. Preparación por encargo, según fecha y disponibilidad.</p>
        <div className={s.dishes}>
          {referencias.map(ref=><article key={ref.numero}>
            <div className={s.photo}><Image fill sizes="(max-width:760px) 93vw, 30vw" src={ref.image} alt={ref.alt}/></div>
            <p className={s.label}>{ref.categoria}</p>
            <h3>{ref.nombre}</h3><p>{ref.texto}</p>
            <Link href={ref.href}>{ref.enlace} →</Link>
          </article>)}
        </div>
      </section>
      <section className={s.quote} id="presupuesto">
        <div>
          <p className={s.label}>Presupuesto por WhatsApp</p>
          <h2>¿Qué celebramos?</h2>
          <p>Cuéntanos tu idea y te ayudamos a calcular las cantidades. Antes de enviar el mensaje podrás revisarlo en WhatsApp.</p>
          <p>Recogida en Playa de Arinaga. Confirmaremos contigo el precio y la disponibilidad.</p>
        </div>
        <EventQuote celebrations/>
      </section>
      <section className={s.events}>
        <div><p className={s.label}>Catering para cumpleaños, comuniones y empresas</p><h2>Para cada ocasión,<br/><em>su menú.</em></h2></div>
        <div>{tipoEventos.map(e=><article key={e.numero}><h3>{e.titulo}</h3><p>{e.texto}</p></article>)}</div>
      </section>
      <section className={s.roast}>
        <video controls playsInline preload="none" poster="/images/pata-asada-corte-portada.webp" src="/images/pata-asada-corte-arimar.mp4" aria-label="Así cortamos la pata asada en AriMar"/>
        <div><p className={s.label}>Del horno de AriMar</p><h2>Pata asada <em>canaria</em></h2>
          <p>Una pata entera, unas papas y alioli. Solo falta decidir quién corta la primera loncha.</p>
          <Link href={referencias[1].href}>Ver la pata asada y reservar →</Link></div>
      </section>
      <section className={s.steps}>
        <h2>Cómo pedir tu catering para recoger</h2>
        <ol>{pasos.map(p=><li key={p.numero}><em>{p.numero}</em><h3>{p.titulo}</h3><p>{p.texto}</p></li>)}</ol>
      </section>
      <section className={s.kitchen}>
        <div className={s.photo}><Image fill sizes="(max-width:760px) 94vw, 45vw" src="/images/arimar-vitrina-comida-para-llevar.webp" alt="Vitrina de comida casera en AriMar, Playa de Arinaga"/></div>
        <div><p className={s.label}>AriMar FoodLab</p><h2>Una mesa para todos.</h2>
          <p>Toda nuestra cocina es 100 % sin gluten. Desde el primer picoteo hasta el postre, todos podéis compartir los mismos platos.</p>
          <Link href="/sin-gluten-gran-canaria">Conocer nuestra cocina →</Link></div>
      </section>
      <Suspense fallback={null}><GoogleReviewsSection/></Suspense>
      <section className={s.faq}>
        <h2>Antes de encargar</h2>
        <div>{dudas.map(d=><details key={d.pregunta}><summary>{d.pregunta}</summary><p>{d.respuesta}</p></details>)}</div>
      </section>
      <section className={s.close}>
        <h2>¿Cuántos sois?</h2>
        <a className={s.button} href={urlPresupuesto}>Hablar con AriMar por WhatsApp →</a>
        <p><a href={siteConfig.mapsUrl}>Avda. Polizón, 67 · Playa de Arinaga</a> · <Link href="/contacto">Contacto</Link></p>
      </section>
    </div>
  )
}
