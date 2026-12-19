import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import HeroSection from '@/components/home/HeroSection'
import FeaturedDishesCarousel from '@/components/FeaturedDishesCarousel'
import ProximoTaller from '@/components/home/ProximoTaller'
import GoogleReviewsSection from '@/components/GoogleReviewsSection'
import LeaveReviewCta from '@/components/LeaveReviewCta'
import SocialLinks from '@/components/SocialLinks'
import { faqCanonicalPath, homeFaqTeasers } from '@/lib/faqContent'
import { siteConfig } from '@/lib/siteConfig'
import s from '@/components/home/portada.module.css'

export const metadata: Metadata = { alternates: { canonical: '/' } }

export default function Home() {
  return (
    <div className={s.home}>
      <HeroSection />
      <FeaturedDishesCarousel />
      <ProximoTaller />
      <section className={s.story} aria-labelledby="comida-dia-a-dia-heading">
        <div className={s.window}>
          <Image src="/images/arimar-20261023-vitrina-arimar.webp" alt="Vitrina de AriMar con platos preparados para llevar" fill sizes="(max-width: 800px) 95vw, 45vw" className="object-cover" />
        </div>
        <div>
          <p className={s.label}>Comida para llevar en Gran Canaria</p>
          <h2 id="comida-dia-a-dia-heading">Nos vemos en <em>la vitrina.</em></h2>
          <p>Hay días de arroz y otros de potaje. En nuestra casa de comidas en Playa de Arinaga encontrarás también <Link href="/pollos-asados-arinaga" className="font-semibold underline underline-offset-4">pollo asado con papas</Link>, tortillas, ensaladas y guisos que cambian según el día. Somos también freiduría y asador de pollos para llevar.</p>
          <p>Puedes elegir aquí mismo o consultar qué queda y hacer tu pedido antes de salir de casa.</p>
          <div className={s.actions}>
            <Link className={s.button} href={siteConfig.pickupUrl}>Consultar y pedir →</Link>
            <Link className={s.link} href="/contacto">Cómo llegar</Link>
          </div>
        </div>
      </section>
      <section className={s.table} aria-labelledby="sin-gluten-home-heading">
        <p className={s.label}>Nuestra cocina en Arinaga</p>
        <h2 id="sin-gluten-home-heading">Una sola carta.<br/><em>Todos a la mesa.</em></h2>
        <p>Desde el rebozado de las croquetas hasta el último postre, toda nuestra cocina es 100 % sin gluten. Si necesitas consultar otros alérgenos, pregunta al equipo antes de pedir.</p>
        <div className={s.actions}>
          <Link className={s.link} href="/sin-gluten-gran-canaria">AriMar sin gluten</Link>
          <Link className={s.link} href="/nuestra-cocina">Así cocinamos</Link>
          <Link className={s.link} href="/valores">Nuestros valores</Link>
        </div>
      </section>
      <section className={s.roast} aria-labelledby="asados-home-heading">
        <Image src="/images/arimar-20261023-pata-horno.webp" alt="Pata asada canaria en el horno de AriMar" fill sizes="100vw" className="object-cover"/>
        <div>
          <p className={s.label}>Catering sin gluten · Encargos y celebraciones</p>
          <h2 id="asados-home-heading">¿Cuántos vienen <em>a comer?</em></h2>
          <p>Para esas comidas en las que hay que buscar más sillas, ofrecemos catering para llevar: pata asada y comida casera por encargo para cumpleaños, comuniones y reuniones. Todo 100 % sin gluten para recoger en Playa de Arinaga.</p>
          <div className={s.actions}>
            <Link className={s.button} href="/pata-asada-gran-canaria">Ver la pata asada →</Link>
            <Link className={s.link} href="/encargos">Catering para llevar y encargos →</Link>
          </div>
        </div>
      </section>
      <section className={s.questions} aria-labelledby="faq-home-heading">
        <div>
          <p className={s.label}>Preguntas habituales</p>
          <h2 id="faq-home-heading">Antes de venir</h2>
          <Link className={s.link} href="/contacto">Avenida Polizón 67, Playa de Arinaga →</Link>
        </div>
        <div>
          {homeFaqTeasers.map(item => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
          <Link className={s.link} href={faqCanonicalPath}>Todas las preguntas frecuentes →</Link>
        </div>
      </section>
      <GoogleReviewsSection />
      <div className={s.end}>
        <LeaveReviewCta variant="inline" />
        <section aria-labelledby="redes-sociales-heading">
          <h2 id="redes-sociales-heading">Dentro de la cocina</h2>
          <SocialLinks />
        </section>
      </div>
    </div>
  )
}
