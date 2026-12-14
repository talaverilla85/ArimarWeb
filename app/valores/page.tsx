import type { Metadata } from 'next'
import Link from 'next/link'
import {siteConfig} from '@/lib/siteConfig'
import Image from 'next/image'
import { faqCanonicalPath } from '@/lib/faqContent'

export const metadata: Metadata = {
  alternates: { canonical: '/valores' },
  title: 'Valores de una cocina 100 % sin gluten | AriMar FoodLab',
  description:
    'Valores de AriMar FoodLab: establecimiento 100 % sin gluten, comida casera sin gluten, sabor honesto, etiqueta clara y cercanía en Playa de Arinaga, Gran Canaria.',
  openGraph: {
    title: 'Valores de una cocina 100 % sin gluten | AriMar FoodLab',
    description:
      'AriMar apuesta por una casa de comidas y freiduría 100 % sin gluten, cercana y clara, en Playa de Arinaga, Gran Canaria.',
    type: 'website',
  },
}

const valueCards = [
  {
    title: 'Sabor honesto',
    text: 'Recetas reconocibles, bien hechas, sin artificios.',
    icon: 'check',
  },
  {
    title: 'Una carta para todos',
    text: 'No hacemos una carta aparte ni una opción aislada. Cocinamos sin ingredientes con gluten para que todo el mundo elija de la misma vitrina.',
    icon: 'heart',
  },
  {
    title: 'Selección corta, frescura real',
    text: 'Preferimos pocas opciones que roten, a una carta interminable.',
    icon: 'leaf',
  },
  {
    title: 'Punto y consistencia',
    text: 'Cuidamos tiempos y cocciones para que el plato salga igual de bien cada día.',
    icon: 'target',
  },
  {
    title: 'Etiqueta clara',
    text: 'Ingredientes y alérgenos, para que elijas con tranquilidad.',
    icon: 'tag',
  },
  {
    title: 'Cercanía',
    text: 'Hablamos claro y te atendemos como nos gusta que nos atiendan.',
    icon: 'heart',
  },
  {
    title: 'Menos desperdicio, más aprovechamiento',
    text: 'Planificamos y rotamos para tirar menos y aprovechar mejor lo que cocinamos.',
    icon: 'recycle',
  },
]

const expectList = [
  'Trato cercano y claro.',
  'Establecimiento 100 % sin gluten - una sola carta para todos.',
  'Platos que cambian según producción y temporada.',
  'Etiquetado con ingredientes y alérgenos.',
  'Cocina con método, orden y limpieza.',
  'Envases pensados para llevarlo bien.',
]

function Icon({ name }: { name: string }) {
  const className = 'w-6 h-6 text-primary-600 flex-shrink-0'
  switch (name) {
    case 'check':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      )
    case 'leaf':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      )
    case 'target':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    case 'tag':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      )
    case 'heart':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      )
    case 'recycle':
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      )
    default:
      return (
        <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      )
  }
}

export default function ValoresPage() {
  return (
    <div className="costa pt-32 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Hero */}
        <header className="relative overflow-hidden rounded-3xl border border-primary-100 bg-gradient-to-br from-primary-50 via-white to-emerald-50 px-6 py-10 md:px-10 mb-16 text-center shadow-sm">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary-700 mb-3">
            Lo que manda en AriMar
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4 tracking-tight">
            Nuestros valores
          </h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Método, cercanía, respeto por el producto y una carta 100 % sin gluten pensada para todos.
          </p>
          <div className="relative aspect-video rounded-t-[40%] overflow-hidden mt-10 bg-slate-100 shadow-md">
            <Image
              src="/images/valores-hero.webp"
              alt="Cocina y equipo de AriMar FoodLab en Playa de Arinaga"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 896px"
              priority
            />
          </div>
        </header>

        {/* Valores principales */}
        <section className="mb-20" aria-labelledby="manda-heading">
          <h2 id="manda-heading" className="text-2xl md:text-3xl font-bold text-slate-800 mb-10 tracking-tight text-center">
            Lo que manda en nuestra cocina
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {valueCards.map((card) => (
              <div
                key={card.title}
                className="border-t border-[#bb935a] py-6 flex flex-col"
              >
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center mb-4">
                  <Icon name={card.icon} />
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2 tracking-tight">
                  {card.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {card.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Lo que puedes esperar siempre */}
        <section className="mb-20" aria-labelledby="esperar-heading">
          <h2 id="esperar-heading" className="text-2xl md:text-3xl font-bold text-slate-800 mb-8 tracking-tight text-center">
            Lo que puedes esperar siempre
          </h2>
          <ul className="space-y-3 list-disc pl-6 max-w-2xl mx-auto text-slate-600 leading-relaxed">
            {expectList.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        {/* Callout local + CTA */}
        <div className="mb-20 space-y-8">
          <div className="rounded-2xl border border-primary-200/80 bg-primary-50/40 px-6 py-6 text-center">
            <p className="text-slate-700 leading-relaxed">
              Hecho en Playa de Arinaga (Agüimes), Gran Canaria, para cuando sales del trabajo, vienes de la playa o simplemente no te apetece cocinar. Tu disfruta, nosotros cocinamos.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/contacto"
              className="w-full sm:w-auto inline-flex justify-center px-8 py-3.5 bg-primary-500 text-white font-semibold rounded-xl hover:bg-primary-600 transition-colors shadow-md"
            >
              Ver ubicación
            </Link>
            <Link
              href="/carta"
              className="w-full sm:w-auto inline-flex justify-center px-8 py-3.5 border-2 border-slate-300 text-slate-700 font-semibold rounded-xl hover:border-slate-400 hover:bg-slate-50 transition-colors"
            >
              Ver carta
            </Link>
            <Link
              href={siteConfig.pickupUrl}
              className="w-full sm:w-auto inline-flex justify-center px-8 py-3.5 bg-primary-500 text-white font-semibold rounded-xl hover:bg-primary-600 transition-colors shadow-md"
            >
              Pedir
            </Link>
          </div>
        </div>

        <section className="pt-8 border-t border-slate-200" aria-labelledby="seo-heading">
          <h2 id="seo-heading" className="text-2xl font-bold text-slate-800 mb-4 tracking-tight">
            Comida para llevar en Playa de Arinaga
          </h2>
          <p className="text-slate-600 leading-relaxed max-w-3xl mb-4">
            AriMar FoodLab es comida casera y freiduría 100 % sin gluten para llevar en Playa de Arinaga (Agüimes, Gran Canaria): rotación diaria, pocas opciones bien hechas y etiquetado claro. Los valores de arriba resumen cómo trabajamos; para horario, dirección o pedidos, usa{' '}
            <Link href="/contacto" className="text-primary-600 font-semibold underline underline-offset-2 hover:decoration-2">
              contacto
            </Link>{' '}
            o las{' '}
            <Link href={faqCanonicalPath} className="text-primary-600 font-semibold underline underline-offset-2 hover:decoration-2">
              preguntas frecuentes
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  )
}

