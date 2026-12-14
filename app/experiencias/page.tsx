import {agenda} from '@/lib/agendaPublica'
import {askForDate,workshopDate,euro,type Workshop} from '@/lib/tallerNavidad'
import styles from '../admin/experiencias/experiencias.module.css'

export const dynamic='force-dynamic'
const title='AriMar Experiencias · Talleres de cocina sin gluten en Playa de Arinaga'
const description='Descubre las próximas fechas de nuestros talleres de cocina en Gran Canaria y solicita tu plaza.'
export const metadata={title,description,alternates:{canonical:'https://arimarfoodlab.es/experiencias'},openGraph:{title,description,url:'https://arimarfoodlab.es/experiencias',images:['https://arimarfoodlab.es/images/experiencias/hero.jpg']}}
type Item=Awaited<ReturnType<typeof agenda>>[number]
function availability(item:Item){
 if(item.phase==='finished')return 'Finalizado'
 if(item.phase==='ongoing')return 'En curso'
 return item.full?'Agotado · Lista de espera':item.free===1?'Última plaza':item.free+' plazas disponibles'
}
function Price({w}:{w:Workshop}){
 return <div><strong>{euro(w.price)}</strong> {w.familyExtra===undefined?'por persona':<>por adulto y niño<span className={styles.seats}>{euro(w.familyExtra)} por niño adicional</span></>}</div>
}
export default async function Page(){
 const all=await agenda()
 const items=all.filter(x=>x.phase==='upcoming')
 const archive=all.filter(x=>x.phase!=='upcoming').reverse()
 const first=items.find(item=>!item.full)??items[0]??archive[0]
 return <div className={styles.root+" costa-talleres"}><div className={styles.preview}>
  <section className={styles.hero}>
   <div className={styles.heroCopy}>
    <div className={styles.wordmark}><b>AriMar</b><span>EXPERIENCIAS</span></div>
    <p className={styles.kicker}>PLAYA DE ARINAGA · GRAN CANARIA</p>
    <h1>Hay sabores<br/>que se <em>viven.</em></h1>
    <p>Ven a cocinar en grupo, aprender nuevas recetas y compartir la mesa en nuestra cocina 100 % sin gluten.</p>
    <a className={styles.heroCta} href="#agenda">Ver todos los talleres <span>↘</span></a>
   </div>
   {first?<a className={styles.heroPhoto} href={first.href}>
    <img src={first.image} alt="" loading="eager"/>
    <span className={styles.stamp}>100%<br/><small>SIN GLUTEN</small></span>
    <span className={styles.nextDate}><small>{availability(first)}</small><strong>{first.w.title} ↗</strong><span>{workshopDate(first.w.date)} · {first.w.time} h</span></span>
   </a>:<div className={styles.heroPhoto}><img src="/images/experiencias/hero.jpg" alt="Cocinando juntos"/></div>}
  </section>
  <div className={styles.strip}><span>Aprende haciendo.</span><span>Disfruta sin gluten.</span><span>Comparte alrededor de la mesa.</span></div>
  <section id="agenda" className={styles.section} style={{scrollMarginTop:90}}>
   <div className={styles.sectionHeading}><div><p className={styles.kicker}>LA AGENDA DE ARIMAR</p><h2>{items.length?<>¿Qué te apetece <em>vivir?</em></>:<>Próximas <em>fechas</em></>}</h2></div></div>
   {!items.length&&<p>Pronto anunciaremos nuevas fechas. <a className={styles.share} href="https://wa.me/34614881678">Pregúntanos por WhatsApp</a></p>}
   {items.map(item=>{
    const {w,id,image,href}=item
    return <article key={id} className={styles.featured}>
     <a className={styles.featurePhoto} href={href} aria-label={'Ver '+w.title}><img loading="lazy" src={image} alt=""/><span className={styles.featureTag}>{availability(item)}</span></a>
     <div className={styles.featureContent} style={{minWidth:0,overflowWrap:'anywhere'}}>
      <p className={styles.kicker}>{workshopDate(w.date)} · {w.time} h · {w.duration} min</p>
      <h3><a href={href}>{w.title}</a></h3>
      <p>{w.description}</p>
      <div className={styles.menuPreview}>{w.menu.map((m,i)=><span key={i}><b>{String(i+1).padStart(2,'0')}</b>{m}</span>)}</div>
      <div className={styles.eventBottom}><Price w={w}/><a className={styles.primary} href={href}>{item.full?'Apuntarme en lista de espera':'Solicitar plaza'} ↗</a></div>
      <a className={styles.share} href={'https://wa.me/?text='+encodeURIComponent('¿Te apuntas conmigo? '+w.title+' · '+workshopDate(w.date)+' · https://arimarfoodlab.es'+href)} target="_blank" rel="noreferrer">Compartir por WhatsApp ↗</a>
     </div>
    </article>
   })}
  </section>
  {archive.length>0&&<section className={styles.section} style={{paddingTop:0}}>
   <div className={styles.sectionHeading}><div><p className={styles.kicker}>EN NUESTRA COCINA</p><h2>Talleres que hemos <em>compartido</em></h2></div></div>
   <div className={styles.eventGrid}>{archive.map(item=>{
    const {w,id,image,href}=item
    return <article key={id} className={styles.event} style={{minWidth:0,overflowWrap:'anywhere'}}>
     <a className={styles.eventPhoto} style={{display:'block'}} href={href} aria-label={'Ver '+w.title}><img loading="lazy" src={image} alt=""/><span>{availability(item)}</span></a>
     <div className={styles.eventBody}>
      <p className={styles.kicker}>{workshopDate(w.date)}</p>
      <h3><a href={href}>{w.title} ↗</a></h3>
      <div className={styles.menuPreview}>{w.menu.map((m,i)=><span key={i}><b>{String(i+1).padStart(2,'0')}</b>{m}</span>)}</div>
      <div className={styles.eventBottom}>
       <a className={styles.primary} href={askForDate(w.title)} target="_blank" rel="noreferrer">Preguntar por otra fecha ↗</a>
       <a className={styles.share} href={href}>Ver taller</a>
      </div>
     </div>
    </article>
   })}</div>
  </section>}
  <footer className={styles.finalCta}><div><p className={styles.kicker}>ARIMAR · PLAYA DE ARINAGA</p><h2>Nos vemos en la cocina.</h2><p>Avenida Polizón 67, Gran Canaria</p></div><a href="https://wa.me/34614881678" className={styles.heroCta}>Pregúntanos por WhatsApp ↗</a></footer>
 </div></div>
}

