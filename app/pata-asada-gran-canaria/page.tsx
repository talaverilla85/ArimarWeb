import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { siteConfig } from '@/lib/siteConfig'
import { PATA_PRECIO_EUR } from '@/lib/pataAsadaConfig'
import SolicitarPata from './SolicitarPata'

const path = '/pata-asada-gran-canaria'
const url = 'https://' + siteConfig.domain + path
const photo = 'https://' + siteConfig.domain + '/images/pata-asada-canaria-arimar-real.jpg'

export const metadata: Metadata = {
  title: 'Pata asada canaria por encargo en Gran Canaria | AriMar',
  description: 'Pata asada canaria entera por encargo en Gran Canaria: 90 € la pieza. Unos 7,5 kg una vez asada y con hueso. Recogida en Playa de Arinaga.',
  alternates: { canonical: path },
  openGraph: {
    type: 'website',
    url,
    title: 'Pata asada canaria por encargo en Gran Canaria | AriMar',
    description: 'Pata asada entera por 90 €. Aproximadamente 7,5 kg ya terminada y con hueso. Elaboración propia y recogida en Playa de Arinaga.',
    locale: 'es_ES',
    images: [{ url: photo, alt: 'Pata asada canaria de AriMar recién salida del horno' }],
  },
  twitter: { card: 'summary_large_image', title: 'Pata asada por encargo en Gran Canaria | AriMar', images: [photo] },
}

const preguntas = [
  {
    q: '¿Dónde comprar pata asada canaria en Gran Canaria?',
    a: 'Puedes encargar una pata asada entera por 90 € en AriMar, Playa de Arinaga (Agüimes, Gran Canaria). Una vez asada pesa unos 7,5 kg con hueso. Consulta disponibilidad de fecha por WhatsApp antes de acudir a recogerla.',
  },
  {
    q: '¿La pata asada se entrega entera o cortada?',
    a: 'Se entrega asada y entera, con hueso, sin cortar ni lonchear. Los aproximadamente 7,5 kg corresponden a la pieza terminada e incluyen el hueso, no son peso de carne deshuesada.',
  },
  {
    q: '¿Puedo encargarla desde Vecindario, Ingenio, Telde o Las Palmas de Gran Canaria?',
    a: 'Sí. Recibimos consultas desde toda Gran Canaria, incluidas Vecindario, Pozo Izquierdo, Cruce de Arinaga, Agüimes, Ingenio, Carrizal, Telde y Las Palmas de Gran Canaria. Puedes organizar el encargo por WhatsApp desde tu municipio y recoger la pata en AriMar, Playa de Arinaga. No hacemos entregas a domicilio.',
  },
  {
    q: '¿Con cuánta antelación tengo que pedirla?',
    a: 'El calendario habilita fechas desde dos días después para las solicitudes de lunes a jueves; las del viernes, sábado y domingo se habilitan a partir del martes siguiente. Son fechas para solicitar, no reservas confirmadas. Todas están sujetas a disponibilidad y pago anticipado.',
  },
  {
    q: '¿Cuánto cuesta una pata asada entera?',
    a: '90 € por pata entera. Peso aproximado: 7,5 kg una vez asada, CON HUESO. Parte de unos 10,5 kg en crudo; el peso final puede variar ligeramente. Confirmamos fecha y disponibilidad por WhatsApp antes de facilitar el enlace de pago.',
  },
  {
    q: '¿Los 7,5 kg son en crudo o una vez terminada?',
    a: 'Son unos 7,5 kg después de asar la pata, con el hueso incluido. Su peso inicial ronda los 10,5 kg en crudo. No equivale a 7,5 kg de carne deshuesada y puede variar según la pieza.',
  },
  {
    q: '¿La pata asada se vende por unidades o por número de comensales?',
    a: 'Se vende por unidades completas. Indica cuántas patas enteras deseas; no calculamos ni recomendamos cantidades en función de los comensales. Cada solicitud queda sujeta a confirmación de disponibilidad y posterior pago anticipado.',
  },
  {
    q: '¿Es una pata asada sin gluten?',
    a: 'Sí. La elaboramos en nuestra cocina de AriMar, que trabaja 100 % sin gluten. Si tienes otras alergias o necesidades alimentarias, indícanoslo antes de encargar.',
  },
  {
    q: '¿Hacéis entrega a domicilio o catering para eventos?',
    a: 'Nuestro servicio consiste en elaborar la pata por encargo para recoger en AriMar, Playa de Arinaga. No incluye transporte, corte en el evento ni personal de catering.',
  },
]

const datosEstructurados = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': url + '#webpage',
      name: 'Pata asada canaria por encargo en Gran Canaria',
      url,
      description: 'Pata asada canaria entera para celebraciones y recogida en AriMar, Playa de Arinaga.',
      inLanguage: 'es-ES',
      about: { '@id': url + '#producto' },
    },
    {
      '@type': 'Product',
      '@id': url + '#producto',
      name: 'Pata asada canaria entera por encargo',
      description: 'Pata asada entera, 90 € por pieza. Peso final aproximado de 7,5 kg una vez asada, con hueso incluido (unos 10,5 kg en crudo). Recogida en Playa de Arinaga, Gran Canaria.',
      image: photo,
      brand: { '@type': 'Brand', name: 'AriMar' },
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Peso aproximado final asado con hueso', value: '7,5 kg' },
        { '@type': 'PropertyValue', name: 'Peso aproximado inicial en crudo', value: '10,5 kg' },
      ],
      offers: {
        '@type': 'Offer',
        price: PATA_PRECIO_EUR,
        priceCurrency: 'EUR',
        url,
        availability: 'https://schema.org/PreOrder',
        seller: { '@id': 'https://' + siteConfig.domain + '/#restaurant' },
        // Producto alimentario perecedero: la política ya publicada distingue
        // las devoluciones ordinarias de las incidencias justificadas.
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: 'ES',
          returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
          merchantReturnLink: 'https://' + siteConfig.domain + '/legal/pedidos-reembolsos',
        },
        availableAtOrFrom: {
          '@type': 'Place',
          name: 'AriMar FoodLab',
          address: {
            '@type': 'PostalAddress',
            streetAddress: siteConfig.address.street,
            addressLocality: siteConfig.address.locality,
            addressRegion: siteConfig.address.province,
            postalCode: siteConfig.address.postalCode,
            addressCountry: 'ES',
          },
        },
      },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': url + '#migas',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'AriMar', item: 'https://' + siteConfig.domain + '/' },
        { '@type': 'ListItem', position: 2, name: 'Pata asada canaria', item: url },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': url + '#preguntas',
      mainEntity: preguntas.map(({ q, a }) => ({
        '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ],
}

const ventajas = [
  { numero: '01', titulo: 'Corteza bien dorada', detalle: 'Buscamos ese contraste entre la superficie tostada y el interior de la pieza.' },
  { numero: '02', titulo: 'El punto bajo control', detalle: 'Utilizamos la sonda de nuestro horno RATIONAL para seguir la temperatura interior durante el asado.' },
  { numero: '03', titulo: 'Para compartir', detalle: 'Una pata entera pensada para cumpleaños, encuentros familiares y celebraciones.' },
]

const pasos = [
  { numero: '01', titulo: 'Solicita tu reserva', detalle: 'Elige una fecha en el calendario, indica cuántas patas enteras quieres y envíanos la solicitud por WhatsApp.' },
  { numero: '02', titulo: 'Confirmamos los detalles', detalle: 'Comprobamos la disponibilidad y te confirmamos por WhatsApp la fecha, la cantidad y la hora de recogida. El precio es 90 € por pata entera.' },
  { numero: '03', titulo: 'Recibes el enlace de pago', detalle: 'Te enviamos el enlace para pagar el encargo por adelantado.' },
  { numero: '04', titulo: 'Reserva confirmada', detalle: 'Comprobamos el pago y dejamos confirmada la reserva. Recoge tus patas en AriMar a la hora acordada.' },
]

export default function PataAsadaPage() {
  return (
    <div className="costa overflow-hidden bg-[#F8FAFC] text-[#1E293B] pt-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados).replace(/</g, '\\u003c') }} />

      <section className="relative overflow-hidden bg-[#123e39] text-white" aria-labelledby="pata-h1">
        <div className="absolute -right-20 -top-44 h-96 w-96 rounded-full border-[70px] border-[#207F85]/20" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl lg:grid-cols-[1.08fr_0.92fr]">
          <div className="flex flex-col justify-center px-6 py-16 md:px-12 md:py-24 lg:py-28">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold uppercase tracking-[0.15em] text-[#B7E1E1]">
              <span>AriMar · Playa de Arinaga</span><span className="h-1 w-1 rounded-full bg-[#B7E1E1]" /><span>Cocina 100 % sin gluten</span>
            </div>
            <h1 id="pata-h1" className="mt-8 max-w-3xl text-4xl font-black leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.8rem]">
              Pata asada <span className="text-[#80D0D1]">canaria</span> por encargo en Gran Canaria
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-[#E3EEEE] md:text-xl">
              Piel dorada, carne jugosa y una pieza para reunir a los tuyos. Aceptamos consultas por encargo desde toda Gran Canaria para cumpleaños, reuniones y celebraciones. La preparamos en nuestra cocina 100 % sin gluten.
            </p>
            <div className="mt-7 rounded-2xl border border-[#80D0D1]/40 bg-white/10 p-5">
              <p className="text-4xl font-black text-white">90 € <span className="text-base font-semibold text-slate-200">por pata entera</span></p>
              <p className="mt-2 text-base font-bold text-[#B7E1E1]">Peso final aproximado: 7,5 kg ya asada y con hueso</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-200">Pieza de unos 10,5 kg en crudo. Se entrega entera, sin deshuesar ni lonchear. El peso puede variar ligeramente.</p>
            </div>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#solicitar-presupuesto" className="inline-flex items-center justify-center rounded-xl bg-[#207F85] px-7 py-4 text-base font-extrabold text-white shadow-lg transition hover:bg-[#278F95] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                Solicitar fecha y unidades <span className="ml-2" aria-hidden="true">↓</span>
              </a>
              <a href="#por-que-jugosa" className="inline-flex items-center justify-center rounded-xl border border-white/50 px-7 py-4 text-base font-bold text-white transition hover:bg-white/10">Descubre cómo la asamos ↓</a>
            </div>
            <p className="mt-6 text-sm leading-relaxed text-slate-300">Encargos para toda Gran Canaria · Cantidad por unidades enteras · Recogida en Playa de Arinaga · Reserva tras verificar el pago.</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Recogida exclusiva en el local, sin envíos a domicilio. Consulta las{' '}
              <Link href="/legal/pedidos-reembolsos" className="font-semibold text-[#B7E1E1] underline underline-offset-4">
                condiciones de anulación y reembolso
              </Link>.
            </p>
          </div>
          <figure className="relative min-h-[360px] bg-[#F3F3EF] lg:min-h-[670px]">
            <Image
              src="/images/pata-asada-canaria-arimar-real.jpg"
              alt="Pata asada canaria auténtica de AriMar, con la piel dorada, recién salida del horno"
              fill priority sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover object-center"
            />
            <figcaption className="absolute bottom-5 left-5 right-5 rounded-xl bg-[#1E293B]/85 p-4 text-sm font-semibold text-white backdrop-blur-sm">
              Nuestra pata asada, de verdad. Fotografía tomada en la cocina de AriMar.
            </figcaption>
          </figure>
        </div>
      </section>

      <div className="border-b border-[#D9E8E8] bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-9 gap-y-3 px-6 py-5 text-sm font-bold text-[#207F85]">
          <span>✓ Elaboración propia</span><span>✓ 100 % sin gluten</span><span>✓ Pieza entera para compartir</span><span>✓ Recogida en Playa de Arinaga</span>
        </div>
      </div>

      <section className="border-b border-[#D9E8E8] bg-[#f2e1c4] px-4 py-14 sm:px-6 md:py-20" aria-labelledby="pata-corte-video-h2">
        <div className="mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-[0.8fr_1.2fr] md:gap-12 lg:gap-20">
          <div className="order-2 md:order-1">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#207F85]">Mira cómo queda al cortarla</p>
            <h2 id="pata-corte-video-h2" className="mt-4 text-3xl font-black leading-tight text-[#1E293B] md:text-4xl">
              Crujiente por fuera. <span className="text-[#207F85]">Jugosa por dentro.</span>
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 md:text-lg">
              No hace falta imaginarlo: descubre el interior de nuestra pata asada en este vídeo real del corte.
            </p>
            <a href="#solicitar-presupuesto" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#207F85] px-6 py-3 text-sm font-extrabold text-white transition hover:bg-[#18686D]">
              Elegir fecha de recogida <span className="ml-2" aria-hidden="true">↓</span>
            </a>
          </div>
          <figure className="order-1 min-w-0 md:order-2">
            <div className="overflow-hidden rounded-2xl border border-[#D9E8E8] bg-[#1E293B] shadow-lg shadow-slate-900/10">
              <video
                className="aspect-video w-full object-cover"
                controls
                playsInline
                preload="none"
                poster="/images/pata-asada-corte-portada.webp"
                aria-label="Vídeo real del corte de la pata asada de AriMar"
              >
                <source src="/images/pata-asada-corte-arimar.mp4" type="video/mp4" />
                Tu navegador no admite este vídeo. <a href="/images/pata-asada-corte-arimar.mp4">Ver el corte de la pata asada</a>.
              </video>
            </div>
            <figcaption className="mt-3 text-center text-xs leading-relaxed text-slate-500">
              Vídeo auténtico de nuestra pata asada · Pulsa reproducir para verlo
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 md:py-28" aria-labelledby="celebrar-h2">
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#207F85]">La protagonista de la mesa</p>
            <h2 id="celebrar-h2" className="mt-4 text-3xl font-black leading-tight md:text-5xl">Hay celebraciones que merecen una buena pata asada.</h2>
          </div>
          <div className="self-end">
            <p className="text-lg leading-relaxed text-slate-600">Un cumpleaños, un almuerzo con amigos, una reunión familiar o una celebración de empresa. La pata asada canaria es una de esas elaboraciones que convierten el momento de servir en parte de la fiesta.</p>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">En AriMar la preparamos entera, con su piel bien dorada y controlando la cocción para cuidar el interior. Tú decides cuándo compartirla.</p>
            <p className="mt-5 text-lg leading-relaxed text-slate-600"><strong className="text-[#1E293B]">¿Buscas comprar pata asada canaria en Gran Canaria?</strong> Recibimos solicitudes desde cualquier punto de la isla, no solo de Arinaga. Elige la fecha deseada y cuántas patas enteras quieres, y te confirmaremos la disponibilidad y la hora de recogida por WhatsApp. El precio es 90 € por unidad. Una vez pagado el encargo, prepararemos las unidades acordadas para su recogida en Playa de Arinaga.</p>
            <Link href="/encargos" className="mt-7 inline-flex font-bold text-[#207F85] underline underline-offset-4">¿Organizas un cumpleaños o comunión? Ver comida para celebraciones y catering para recoger ↗</Link>
          </div>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {ventajas.map((item) => (
            <article key={item.numero} className="rounded-2xl border border-[#DFE9E9] bg-white p-7 shadow-sm">
              <p className="mb-8 text-sm font-extrabold tracking-widest text-[#207F85]">{item.numero}</p>
              <h3 className="text-xl font-extrabold">{item.titulo}</h3>
              <p className="mt-3 leading-relaxed text-slate-600">{item.detalle}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-[#D9E8E8] bg-[#F1F8F7] px-6 py-16 md:py-20" aria-labelledby="zonas-pata-heading">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#207F85]">Encargos desde toda la isla</p>
          <h2 id="zonas-pata-heading" className="mt-4 max-w-4xl text-3xl font-black leading-tight md:text-4xl">
            ¿Vives en Vecindario, Ingenio, Telde o Las Palmas? También puedes encargar tu pata asada.
          </h2>
          <p className="mt-5 max-w-4xl text-lg leading-relaxed text-slate-600">
            Puedes consultarnos desde cualquier municipio de Gran Canaria por WhatsApp. Preparamos la pieza entera
            para tu celebración y acordamos contigo la fecha de recogida en nuestra casa de comidas de Playa de Arinaga.
            <strong className="text-slate-800"> No tenemos puntos de recogida en otras localidades ni ofrecemos reparto a domicilio.</strong>
          </p>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#D5E7E7] bg-white p-6">
              <h3 className="text-lg font-extrabold text-[#1E293B]">Sureste de Gran Canaria</h3>
              <p className="mt-3 leading-relaxed text-slate-600">Vecindario, Pozo Izquierdo, Cruce de Arinaga, Agüimes, Ingenio y Carrizal.</p>
            </div>
            <div className="rounded-2xl border border-[#D5E7E7] bg-white p-6">
              <h3 className="text-lg font-extrabold text-[#1E293B]">Telde y alrededores</h3>
              <p className="mt-3 leading-relaxed text-slate-600">También puedes reservar tu pata asada desde Telde y localidades próximas.</p>
            </div>
            <div className="rounded-2xl border border-[#D5E7E7] bg-white p-6">
              <h3 className="text-lg font-extrabold text-[#1E293B]">Las Palmas y resto de la isla</h3>
              <p className="mt-3 leading-relaxed text-slate-600">Atendemos consultas desde Las Palmas de Gran Canaria y otros municipios de la isla.</p>
            </div>
          </div>
          <a href="#solicitar-presupuesto" className="mt-9 inline-flex rounded-xl bg-[#207F85] px-7 py-4 font-bold text-white transition hover:bg-[#18686D]">
            Elegir fecha y solicitar patas ↓
          </a>
        </div>
      </section>

      <section id="por-que-jugosa" className="bg-white px-6 py-20 md:py-28" aria-labelledby="sonda-h2">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div className="relative overflow-hidden rounded-3xl bg-[#EFF5F5]">
            <Image src="/images/cocina-rational.webp" alt="Equipamiento RATIONAL de la cocina de AriMar, utilizado para controlar los asados" width={900} height={780} sizes="(max-width: 1024px) 100vw, 42vw" className="h-[360px] w-full object-cover md:h-[510px]" />
            <p className="border-t border-[#CFE4E4] px-6 py-4 text-sm font-semibold text-[#207F85]">Nuestra cocina, nuestro proceso. Sin imágenes de catálogo.</p>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#207F85]">Así cuidamos el asado</p>
            <h2 id="sonda-h2" className="mt-4 text-3xl font-black leading-tight md:text-5xl">¿Por qué queda tan jugosa?</h2>
            <p className="mt-6 text-lg leading-relaxed text-slate-600">Una buena pata asada no depende solo del tiempo que pasa en el horno. También importa saber qué está ocurriendo en el centro de la pieza.</p>
            <p className="mt-5 text-lg leading-relaxed text-slate-600">Por eso trabajamos con la <strong className="text-[#1E293B]">sonda de temperatura interior de nuestro horno RATIONAL</strong>. Programamos el punto de cocción que buscamos y seguimos la temperatura de la carne durante el proceso. Ese control nos ayuda a evitar una cocción excesiva y a mantener la jugosidad, mientras cuidamos el acabado dorado de la piel.</p>
            <div className="mt-8 border-l-4 border-[#207F85] bg-[#F8FAFC] p-6">
              <p className="text-xl font-extrabold">No se trata de cocinar más. Se trata de cocinar en su punto.</p>
              <p className="mt-2 text-sm text-slate-600">El resultado también depende de la pieza, de la preparación y del asado completo.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f2e1c4] px-6 py-20 md:py-24" aria-labelledby="pasos-h2">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#207F85]">Cómo hacer tu encargo</p>
            <h2 id="pasos-h2" className="mt-4 text-3xl font-black md:text-5xl">Pata asada para cumpleaños y eventos, sin complicaciones.</h2>
            <p className="mt-5 text-lg text-slate-600">Solicita la fecha y el número de patas enteras que quieras. Nos encargamos de confirmar los detalles por WhatsApp y enviarte el enlace de pago para completar la reserva.</p>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {pasos.map((p) => (
              <div key={p.numero} className="rounded-2xl bg-white p-6 shadow-sm">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#207F85] text-lg font-black text-white">{p.numero}</span>
                <h3 className="mt-7 text-xl font-extrabold">{p.titulo}</h3>
                <p className="mt-3 leading-relaxed text-slate-600">{p.detalle}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm leading-relaxed text-slate-600">
            <strong>Recogida en AriMar:</strong> Avenida Polizón 67, Playa de Arinaga (Agüimes), <strong>de 11:30 a 16:00 h</strong>, a la hora acordada. No realizamos reparto, servicio de sala, montaje ni corte en eventos.
            {' '}<a href={siteConfig.mapsUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-[#207F85] underline underline-offset-4">Cómo llegar en Google Maps ↗</a>
          </p>
        </div>
      </section>

      <section className="px-6 py-20 md:py-28" aria-label="Solicita presupuesto de pata asada">
        <div className="mx-auto max-w-3xl"><SolicitarPata /></div>
      </section>

      <section className="bg-white px-6 py-20 md:py-24" aria-labelledby="faq-h2">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#207F85]">Antes de encargar</p>
          <h2 id="faq-h2" className="mt-4 text-3xl font-black md:text-4xl">Preguntas frecuentes sobre nuestra pata asada</h2>
          <div className="mt-9 divide-y divide-[#DAE7E7] border-y border-[#DAE7E7]">
            {preguntas.map(({ q, a }) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-5 text-lg font-bold marker:hidden">
                  <span>{q}</span><span className="text-2xl font-light text-[#207F85] transition group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="max-w-3xl pt-3 leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#1E293B] px-6 py-16 text-white md:py-20" aria-labelledby="final-pata-h2">
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#B7E1E1]">Tú disfruta, nosotros cocinamos</p>
            <h2 id="final-pata-h2" className="mt-3 text-3xl font-black md:text-5xl">La próxima celebración puede tener sabor a AriMar.</h2>
            <p className="mt-4 text-lg text-slate-200">Pregunta por nuestra pata asada canaria. Estamos en Avenida Polizón 67, Playa de Arinaga (Agüimes, Gran Canaria).</p>
            <div className="mt-5 flex flex-wrap gap-5 text-sm">
              <Link href="/contacto" className="font-semibold text-[#B7E1E1] underline underline-offset-4">Dónde estamos ↗</Link>
              <Link href="/carta" className="font-semibold text-[#B7E1E1] underline underline-offset-4">Descubre nuestra carta ↗</Link>
            </div>
          </div>
          <a href="#solicitar-presupuesto" className="inline-flex justify-center rounded-xl bg-[#207F85] px-8 py-4 font-extrabold text-white transition hover:bg-[#278F95]">Solicitar fecha y unidades ↓</a>
        </div>
      </section>
    </div>
  )
}

