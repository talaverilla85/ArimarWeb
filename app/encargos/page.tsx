import type { Metadata } from 'next'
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
const mainImage = '/images/arimar-vitrina-comida-para-llevar.webp'

export const metadata: Metadata = {
  title: 'Catering sin gluten en Gran Canaria para recoger | AriMar',
  description:
    'Comida para cumpleaños, comuniones y eventos en Gran Canaria: picoteo, asados y platos caseros 100 % sin gluten. Encarga y recoge en Playa de Arinaga.',
  alternates: { canonical: pagePath },
  openGraph: {
    title: 'Catering sin gluten en Gran Canaria para recoger | AriMar',
    description:
      'Nosotros cocinamos, tú celebras. Comida casera 100 % sin gluten por encargo para cumpleaños, comuniones y reuniones. Recogida en Playa de Arinaga.',
    url: pageUrl,
    type: 'website',
    locale: 'es_ES',
    images: [
      {
        url: mainImage,
        alt: 'Vitrina real de AriMar con platos caseros 100 % sin gluten para llevar',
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
    pregunta: '¿Preparáis catering para cumpleaños y comuniones en Gran Canaria?',
    respuesta:
      'Sí. En AriMar preparamos comida casera por encargo para cumpleaños, comuniones, bautizos, reuniones familiares y eventos de empresa. Nuestro formato actual es catering para llevar: se recoge en el local de Playa de Arinaga, sin servicio en el lugar del evento.',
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
  'Hola, AriMar. Quiero pedir presupuesto de comida para una celebración.',
  '',
  'Tipo de evento (cumpleaños, comunión, bautizo, reunión de empresa, etc.):',
  'Fecha de la celebración:',
  'Número de adultos y niños:',
  'Platos o tipo de comida que nos gustaría:',
  'Hora aproximada de recogida:',
  'Otras observaciones:',
].join('\n')

const urlPresupuesto = getWhatsAppUrl(mensajePresupuesto)

const boton =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary-500 px-7 py-3.5 text-center font-bold text-white shadow-sm transition-colors hover:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700 focus-visible:ring-offset-2'

const enlace =
  'inline-flex min-h-11 items-center gap-2 font-bold text-primary-800 underline decoration-primary-300 underline-offset-4 hover:text-primary-950'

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
    <div className="overflow-hidden bg-white pb-16 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <section className="relative bg-gradient-to-br from-[#f2f9f7] via-white to-[#fbf7ef] pb-20 pt-24 md:pb-28 md:pt-32">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[0.94fr_1.06fr] lg:gap-16 lg:px-8">
          <div>
            <p className="mb-6 text-xs font-extrabold uppercase tracking-[0.18em] text-primary-800">
              AriMar · Playa de Arinaga · 100 % sin gluten
            </p>
            <h1 className="text-balance text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.7rem]">
              Catering para llevar en Gran Canaria.
              <span className="mt-3 block text-primary-700">
                Nosotros cocinamos, tú celebras.
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-slate-700 md:text-xl">
              Cumpleaños, comuniones, bautizos, comidas familiares y reuniones de empresa.
              Preparamos comida casera por encargo, en nuestra cocina 100 % sin gluten,
              para que puedas compartirla con quien tú quieras.
            </p>
            <p className="mt-4 max-w-xl leading-relaxed text-slate-600">
              Tú eliges la celebración. Nosotros te ayudamos con los platos y las
              cantidades. <strong>Recoges tu pedido en AriMar, Playa de Arinaga.</strong>
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-5">
              <a
                href={urlPresupuesto}
                target="_blank"
                rel="noopener noreferrer"
                className={boton}
              >
                Pedir presupuesto por WhatsApp <span aria-hidden="true">→</span>
              </a>
              <a
                href="#que-preparamos"
                className={enlace}
              >
                Ver ideas para tu celebración <span aria-hidden="true">↓</span>
              </a>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2 border-t border-primary-200 pt-6 text-sm font-semibold text-slate-600">
              <span>100 % sin gluten</span>
              <span>Presupuesto personalizado</span>
              <span>Recogida en local</span>
            </div>
          </div>
          <figure className="mx-auto w-full max-w-2xl lg:max-w-none">
            <div className="relative aspect-[3/2] overflow-hidden rounded-[1.5rem] bg-slate-100 shadow-2xl lg:aspect-[5/4]">
              <Image
                src={mainImage}
                alt="Vitrina real de AriMar con elaboraciones caseras y platos sin gluten para llevar"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-3 text-sm text-slate-500">
              Comida real de nuestra cocina. El menú para eventos se acuerda según disponibilidad.
            </figcaption>
          </figure>
        </div>
      </section>

      {campanaNavidad && (
        <aside className="border-y border-[#703d4a] bg-[#572638] px-4 py-6 text-white sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.17em] text-[#f9e1b4]">
                Encargos de temporada
              </p>
              <p className="mt-1 text-lg font-bold">
                ¿Preparas una comida de Navidad? Tenemos una carta especial.
              </p>
            </div>
            <Link href="/navidad" className="inline-flex min-h-11 items-center font-bold text-[#ffe8ae] underline underline-offset-4">
              Ver la carta navideña <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </aside>
      )}

      <section className="py-20 md:py-24" aria-labelledby="que-celebras">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-[0.85fr_1.15fr] md:gap-14">
            <div>
              <p className="mb-5 text-xs font-extrabold uppercase tracking-[0.2em] text-primary-800">
                Comida para eventos en Gran Canaria
              </p>
              <h2 id="que-celebras" className="text-balance text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Hay celebraciones que se disfrutan más
                <span className="mt-2 block text-primary-700">sin estar en la cocina.</span>
              </h2>
            </div>
            <p className="border-t-2 border-primary-500 pt-6 text-lg leading-relaxed text-slate-700">
              Desde una comida para diez amigos hasta un encargo para un grupo grande.
              No tenemos un menú único: estudiamos qué necesitas, qué podemos
              elaborar y cómo organizar la recogida para que todo llegue preparado.
            </p>
          </div>
          <div className="mt-12 grid border-t border-slate-200 md:grid-cols-2 md:gap-x-14">
            {tipoEventos.map((evento) => (
              <article key={evento.numero} className="grid grid-cols-[48px_1fr] gap-3 border-b border-slate-200 py-7">
                <span className="pt-1 text-sm font-extrabold tracking-widest text-primary-700">
                  {evento.numero}
                </span>
                <div>
                  <h3 className="text-xl font-bold tracking-tight text-slate-900">
                    {evento.titulo}
                  </h3>
                  <p className="mt-3 leading-relaxed text-slate-600">
                    {evento.texto}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="que-preparamos" className="bg-[#f8f4ee] py-20 md:py-24" aria-labelledby="referencias-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="mb-5 text-xs font-extrabold uppercase tracking-[0.2em] text-primary-800">
              Ideas de nuestra cocina
            </p>
            <h2 id="referencias-heading" className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              Picoteo, asados y comida casera
              <span className="mt-2 block text-primary-700">para compartir de verdad.</span>
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">
              Estas son algunas de las elaboraciones que hacemos en AriMar.
              Para cada evento te confirmamos qué platos podemos preparar,
              las cantidades y la presentación antes de cerrar el presupuesto.
            </p>
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-3">
            {referencias.map((ref) => (
              <article key={ref.numero} className="flex flex-col">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.35rem] bg-slate-200">
                  <Image
                    src={ref.image}
                    alt={ref.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col pt-6">
                  <p className="text-xs font-extrabold uppercase tracking-[0.17em] text-primary-800">
                    {ref.categoria}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold leading-tight tracking-tight">
                    {ref.nombre}
                  </h3>
                  <p className="mt-4 flex-1 leading-relaxed text-slate-600">
                    {ref.texto}
                  </p>
                  <Link href={ref.href} className={enlace + ' mt-5'}>
                    {ref.enlace} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-11 border-l-[3px] border-primary-500 pl-5 text-sm leading-relaxed text-slate-600">
            La selección de la vitrina diaria no equivale a un menú cerrado para eventos.
            Los platos, las cantidades, los envases y la disponibilidad para el encargo
            se acuerdan contigo antes de confirmarlo.
          </p>
        </div>
      </section>

      <section className="py-20 md:py-24" aria-labelledby="como-funciona">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-14">
            <div>
              <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.2em] text-primary-800">
                Sencillo, de principio a fin
              </p>
              <h2 id="como-funciona" className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                Tú pones la fecha.
                <span className="mt-2 block text-primary-700">Nosotros ponemos la comida.</span>
              </h2>
              <p className="mt-5 leading-relaxed text-slate-600">
                Catering para recoger, sin contratar montaje, camareros ni mobiliario.
                Preparamos el pedido según nuestra capacidad de producción y la fecha acordada.
              </p>
            </div>
            <ol className="divide-y divide-slate-200 border-y border-slate-200">
              {pasos.map((paso) => (
                <li key={paso.numero} className="grid grid-cols-[58px_1fr] gap-4 py-6">
                  <span className="text-3xl font-extrabold tracking-tight text-primary-700">
                    {paso.numero}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold">{paso.titulo}</h3>
                    <p className="mt-2 leading-relaxed text-slate-600">{paso.texto}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-9 flex flex-wrap gap-5">
            <a href={urlPresupuesto} target="_blank" rel="noopener noreferrer" className={boton}>
              Cuéntanos tu evento <span aria-hidden="true">→</span>
            </a>
            <span className="self-center text-sm text-slate-600">
              Presupuesto y fecha sujetos a confirmación.
            </span>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#153d38] py-16 text-white md:py-20" aria-labelledby="sin-gluten-eventos">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:gap-16 lg:px-8">
          <div>
            <p className="mb-5 text-xs font-extrabold uppercase tracking-[0.2em] text-[#bce6d9]">
              Catering 100 % sin gluten
            </p>
            <h2 id="sin-gluten-eventos" className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              Una sola cocina para todos los invitados.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-white/85">
              En AriMar no preparamos solo una alternativa sin gluten:
              <strong> toda nuestra cocina es 100 % sin gluten.</strong> Es una forma
              más sencilla de organizar una celebración en la que hay personas
              con celiaquía o que necesitan evitar el gluten.
            </p>
            <p className="mt-4 leading-relaxed text-white/75">
              Puedes consultar ingredientes y otros alérgenos antes de confirmar
              los platos, para elegir con información clara.
            </p>
            <Link href="/sin-gluten-gran-canaria" className="mt-6 inline-flex min-h-11 items-center font-bold text-[#d0f0e2] underline underline-offset-4 hover:text-white">
              Conoce nuestra cocina sin gluten <span aria-hidden="true">→</span>
            </Link>
          </div>
          <figure className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-[#2b5148]">
            <Image
              src="/images/arimar-20261023-costillas-asadas.webp"
              alt="Costillas asadas de AriMar, una de las elaboraciones de nuestra cocina sin gluten"
              fill
              sizes="(max-width: 768px) 100vw, 45vw"
              className="object-cover"
            />
          </figure>
        </div>
      </section>

      <section className="bg-[#f5f9f7] py-16 md:py-20" aria-labelledby="preguntas-encargos">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 md:grid-cols-[0.83fr_1.17fr] md:gap-16 lg:px-8">
          <div>
            <p className="mb-5 text-xs font-extrabold uppercase tracking-[0.2em] text-primary-800">
              Todo claro antes de encargar
            </p>
            <h2 id="preguntas-encargos" className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              Preguntas sobre nuestro catering para llevar
            </h2>
            <p className="mt-5 leading-relaxed text-slate-600">
              Preparamos comida para eventos, pero no un servicio de catering
              con camareros. Queremos que sepas cómo funciona antes de pedir.
            </p>
            <a href={siteConfig.mapsUrl} target="_blank" rel="noopener noreferrer" className={enlace + ' mt-6'}>
              Cómo llegar a AriMar <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {dudas.map(({ pregunta, respuesta }) => (
              <details key={pregunta} className="group py-5">
                <summary className="cursor-pointer pr-5 text-base font-bold leading-snug text-slate-900 marker:text-primary-700 hover:text-primary-800">
                  {pregunta}
                </summary>
                <p className="mt-3 max-w-xl leading-relaxed text-slate-600">{respuesta}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-4 overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-primary-50 to-[#f8f4ed] px-6 py-12 sm:mx-6 sm:px-10 md:mx-8 md:py-16" aria-labelledby="presupuesto-heading">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.2em] text-primary-800">
              Comida por encargo en Gran Canaria
            </p>
            <h2 id="presupuesto-heading" className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
              ¿Cuántos vienen a celebrar?
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">
              Escríbenos la fecha y cuántos seréis. Te ayudamos a elegir
              una propuesta de comida casera 100 % sin gluten.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">
              Recogida en <Link href="/contacto" className="font-semibold underline underline-offset-4">Avenida Polizón 67, Playa de Arinaga</Link>,
              Agüimes, Gran Canaria.
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-3">
            <a href={urlPresupuesto} target="_blank" rel="noopener noreferrer" className={boton}>
              Solicitar presupuesto <span aria-hidden="true">→</span>
            </a>
            <p className="max-w-[260px] text-sm text-slate-500">
              Por WhatsApp. Sin compromiso hasta que confirmemos el pedido.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
