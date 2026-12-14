import type { Metadata } from 'next'
import Link from 'next/link'
import { buildFaqPageJsonLd, faqCanonicalPath, siteFaqItems } from '@/lib/faqContent'
import JsonLdScript from '@/components/JsonLdScript'

export const metadata: Metadata = {
  title: 'Preguntas frecuentes sin gluten | AriMar FoodLab – Playa de Arinaga',
  description:
    'Respuestas sobre carta 100 % sin gluten, alérgenos, horario, ubicación y comida casera para llevar en AriMar FoodLab (Playa de Arinaga, Gran Canaria).',
  openGraph: {
    title: 'Preguntas frecuentes sin gluten | AriMar FoodLab – Playa de Arinaga',
    description:
      'Carta 100 % sin gluten, horario, ubicación, alérgenos y pedidos para llevar en AriMar FoodLab, Playa de Arinaga.',
    type: 'website',
    url: `https://arimarfoodlab.es${faqCanonicalPath}`,
  },
  alternates: {
    canonical: faqCanonicalPath,
  },
}

const faqJsonLd = buildFaqPageJsonLd(siteFaqItems)

export default function PreguntasFrecuentesPage() {
  return (
    <>
      <JsonLdScript data={faqJsonLd} />
      <div className="costa pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <header className="mb-12 text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-800 mb-4 tracking-tight">
              Preguntas frecuentes
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed">
              Aquí reunimos las dudas más habituales sobre nuestra carta 100 % sin gluten, alérgenos,
              pedidos y ubicación en Playa de Arinaga. Si no encuentras lo que buscas,{' '}
              <Link
                href="/contacto"
                className="text-primary-600 font-semibold underline underline-offset-2 hover:decoration-2"
              >
                escríbenos desde contacto
              </Link>
              .
            </p>
          </header>

          <ul className="list-none pl-0">
            {siteFaqItems.map((item) => (
              <li
                key={item.question}
                className="border-t border-[#bba886] py-5"
              >
                <details><summary className="cursor-pointer font-semibold">{item.question}</summary>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed mt-3">{item.answer}</p></details>
              </li>
            ))}
          </ul>

          <p className="mt-12 text-center text-slate-600 text-sm">
            <Link href="/carta" className="text-primary-600 font-semibold hover:underline">
              Ver carta
            </Link>
            {' · '}
            <Link href="/contacto" className="text-primary-600 font-semibold hover:underline">
              Ubicación y horario
            </Link>
          </p>
        </div>
      </div>
    </>
  )
}

