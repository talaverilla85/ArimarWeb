import Link from 'next/link'
import Image from 'next/image'
import { siteConfig } from '@/lib/siteConfig'
import { connection } from 'next/server'
import { canaryDate, earliestNavidadPickup, isNavidadCampaignOpen, NAVIDAD_LAST_DAY } from '@/lib/navidadSeason'
import s from './portada.module.css'

export default async function HeroSection() {
  await connection()
  const day = canaryDate()
  const canBook = earliestNavidadPickup(day) <= NAVIDAD_LAST_DAY
  return (
    <section className={s.opening} aria-labelledby="portada-titulo">
      <div className={s.cover}>
        <div className={s.intro}>
          <div className={s.place}>
            <svg width="62" height="38" viewBox="0 0 62 38" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 22a13 13 0 0 1 26 0M31 1v4M15 6l3 3m29-3-3 3M7 16l5 1m43-1-5 1" stroke="#b65527"/>
              <path d="M2 25q7-6 15-1t15 0t15 0t13 0M8 32q5-3 10 0t14 0t14 0t9 1"/>
            </svg>
            Playa de Arinaga · Gran Canaria
          </div>
          <h1 id="portada-titulo">Comida casera<br/>y freiduría<br/><em>100 % sin gluten</em><span className="sr-only"> en Arinaga</span></h1>
          <p>En AriMar, la ropa vieja, las croquetas y el pollo agridulce salen de la misma cocina. Elige lo que te apetezca y llévatelo a casa.</p>
          <div className={s.actions}>
            <Link href={siteConfig.pickupUrl} className={s.button}>Ver qué hay hoy y pedir →</Link>
            <Link href="/carta" className={s.link}>Ver la carta</Link>
          </div>
        </div>
        <figure className={s.photo}>
          <Image src="/images/arimar-20261023-pollo-agridulce-hero.webp" alt="Pollo agridulce de AriMar con pimientos y piña" fill priority sizes="(max-width: 800px) 100vw, 52vw" className="object-cover"/>
          <figcaption>Pollo agridulce</figcaption>
        </figure>
      </div>
      {isNavidadCampaignOpen(day) && (
        <Link href="/navidad" prefetch={false} className={s.season}>
          <strong>✧ Navidad en AriMar</strong>
          <span>{canBook ? 'Encargos con 7 días de antelación' : 'El plazo de encargos ha finalizado'}</span>
          <b>{canBook ? 'Crea tu menú' : 'Ver carta de Navidad'} →</b>
        </Link>
      )}
    </section>
  )
}
