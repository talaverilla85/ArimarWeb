import Image from 'next/image'
import Link from 'next/link'
import { siteConfig, getWhatsAppUrl } from '@/lib/siteConfig'
import s from './hoy.module.css'

const title = '¿Qué hay hoy en AriMar? | Comida para llevar en Playa de Arinaga'
const description = 'Consulta los platos y precios de hoy, pide online y recoge en Avenida Polizón 67. Cocina casera y freiduría 100 % sin gluten en Gran Canaria.'
const rice = '/images/arimar-20261023-arroz-negro.webp'
export const metadata = {
  title, description, alternates: { canonical: '/hoy' },
  openGraph: { title, description, url: 'https://arimarfoodlab.es/hoy', images: ['https://arimarfoodlab.es'+rice] }
}

function Order() {
  return <a className={s.order} href={siteConfig.pickupUrl}>Pedir · Ver platos y precios <span aria-hidden="true">→</span></a>
}

export default function HoyPage() {
  return <div className={s.page}>
    <section className={s.hero} aria-labelledby="hoy">
      <figure>
        <Image src={rice} alt="Arroz negro con gambas de AriMar en su envase para llevar" fill priority sizes="(max-width: 800px) 100vw, 52vw" />
        <figcaption>Arroz negro con gambas</figcaption>
      </figure>
      <div className={s.copy}>
        <p className={s.eyebrow}>Playa de Arinaga · 100 % sin gluten</p>
        <h1 id="hoy">Comer bien <em>sin tener que cocinar.</em></h1>
        <p>Elige tu comida en la carta de hoy y pasa a recogerla por AriMar.</p>
        <Order />
        <small>El pedido se hace en Qamarero.</small>
        <address>
          <a href={siteConfig.mapsUrl}>Avda. Polizón, 67 · Cómo llegar →</a>
          <span>Todos los días de 11:30 a 16:00</span>
        </address>
      </div>
    </section>
    <section className={s.menu} aria-labelledby="vitrina">
      <p className={s.eyebrow}>Casa de comidas y freiduría</p>
      <h2 id="vitrina">Un vistazo a <em>nuestra cocina</em></h2>
      <p>Un pollo para compartir, un poke para llevar a la playa o algo dulce para después. La selección cambia cada día.</p>
      <div className={s.photos}>
        {[
          ['pollos-asados','Pollo asado'],
          ['poke-pollo','Poke de pollo'],
          ['mousse-limon','Mousse de limón']
        ].map(([file,name])=><figure key={file}>
          <div><Image src={'/images/arimar-20261023-'+file+'.webp'} alt={name} fill sizes="(max-width: 600px) 50vw, 33vw"/></div>
          <figcaption>{name}</figcaption>
        </figure>)}
      </div>
      <Order />
      <Link href="/carta">Conocer la carta de AriMar</Link>
    </section>
    <section className={s.visit} aria-labelledby="venir">
      <div>
        <h2 id="venir">¿Es tu primera vez?</h2>
        <p>Somos una casa de comidas para llevar en Playa de Arinaga. Puedes pedir online o venir a elegir en la vitrina. Toda la cocina es sin gluten.</p>
        <a href={siteConfig.mapsUrl}>Abrir en Google Maps →</a>
        <a href={getWhatsAppUrl('Hola, AriMar. Tengo una consulta sobre la comida para recoger hoy.')}>WhatsApp · {siteConfig.whatsappPhoneDisplay}</a>
      </div>
      <div>
        <h2>También en AriMar</h2>
        <Link href="/experiencias">Talleres de cocina →</Link>
        <Link href="/encargos">Menús para celebraciones →</Link>
      </div>
    </section>
  </div>
}
