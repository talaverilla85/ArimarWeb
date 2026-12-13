'use client'
import {useEffect,useRef,useState,type FormEvent,type ReactNode} from 'react'
import Link from 'next/link'
import {reminderVersions,scheduledReminders,audience,broadcastText,phoneKey,agenda,canBook,waitingGroups,upcoming,available,occupied,waiting,money,dateLabel,statuses,photo,samplePhone,family,tariff,quote,bookingTotal,type State,type Experience,type Session,type Booking} from '@/lib/experiencias'
import {christmasKey,managementUrl,type RealSummary} from '@/lib/tallerNavidad'
import styles from './experiencias.module.css'

const endpoint='/api/navidad/admin/experiencias'
const previewPath='/admin/experiencias/vista'
const photos=[photo('hero'),photo('mexico'),photo('navidad'),photo('equipo'),photo('manos'),photo('tacos'),'/images/cocina-emplatado.webp','/images/cocina-ivario.webp','/images/cocina-servicio.webp']
const blankExp={id:'',title:'',theme:'Sabores del mundo',subtitle:'',description:'',menu:[],image:photo('hero'),duration:180,recipeUrl:'',active:true}
const blankSession=(experienceId:string):Session=>({id:'',experienceId,date:'',time:'18:00',capacity:12,price:4500,status:'draft',costPerPerson:1000,fixedCost:5000})
const formatPrice=(c:number)=>String(c/100)
const bookingRef=(b:Booking)=>'EX-'+b.id.slice(0,8).toUpperCase()
type Action=(d:Record<string,unknown>)=>Promise<boolean>
function Photo({src,alt,cls=''}:{src:string,alt:string,cls?:string}){return <img src={src} alt={alt} className={cls} loading="lazy" decoding="async" onError={e=>{if(!e.currentTarget.src.endsWith('/images/cocina-emplatado.webp'))e.currentTarget.src='/images/cocina-emplatado.webp'}}/>}
function UploadPhoto({onChange}:{onChange:(url:string)=>void}){const [busy,setBusy]=useState(false),[error,setError]=useState('');return <div className={styles.form}><Field label="Subir fotografía (JPG, PNG o WebP · máx. 2 MB)"><input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async e=>{const file=e.target.files?.[0];if(!file)return;setBusy(true);setError('');try{const form=new FormData();form.append('photo',file);const r=await fetch(endpoint+'/foto',{method:'POST',body:form});const data=await r.json();if(!r.ok)throw Error(data.error);onChange(data.url)}catch(e){setError((e as Error).message)}finally{setBusy(false)}}}/></Field>{busy&&<p>Subiendo…</p>}{error&&<p role="alert">{error}</p>}</div>}
function Field({label,children}:{label:string,children:ReactNode}){return <label className={styles.field}>{label}{children}</label>}
function euros(v:string){return Math.round(Number(v)*100)}
function Share({c,e}:{c:Session,e:Experience}){
 const [hint,setHint]=useState('')
 const url=()=>window.location.origin+previewPath+'?fecha='+encodeURIComponent(c.id)
 const message='Demo privada de AriMar · '+e.title+' · '+dateLabel(c.date)+' a las '+c.time+' h · '+money(c.price)+' '+tariff(c)+' · Requiere acceso de administración.'
 async function instagram(){
  if(navigator.share){
   try{await navigator.share({title:e.title,text:message,url:url()});return}
   catch(err){if((err as Error).name==='AbortError')return}
  }
  try{await copy(url());setHint('Enlace copiado. Pégalo en un mensaje de Instagram.')}
  catch{setHint(url())}
 }
 return <div className={styles.networks}>
  <strong>¿Con quién vendrías?</strong>
  <button type="button" onClick={()=>window.open('https://wa.me/?text='+encodeURIComponent(message+' '+url()),'_blank','noopener,noreferrer')}>WhatsApp</button>
  <button type="button" onClick={instagram}>Instagram</button>
  <button type="button" onClick={()=>window.open('https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url()),'_blank','noopener,noreferrer')}>Facebook</button>
  <small role="status">{hint||'Enlace privado · Para Instagram, elige la app al compartir o copia el enlace.'}</small>
  <button type="button" onClick={async()=>{try{await copy(url());setHint('Enlace copiado.')}catch{setHint(url())}}}>Copiar enlace</button>
 </div>
}
function seats(s:State,c:Session){
 const n=available(s,c)
 return canBook(s,c)?(n===1?'Última plaza':n+' plazas disponibles'):'Agotado'
}
function copy(text:string){if(navigator.clipboard)return navigator.clipboard.writeText(text);return Promise.reject(Error('El navegador no permite copiar.'))}

export default function Experiencias({preview=false}:{preview?:boolean}){
 const [state,setState]=useState<State|null>(null),[revision,setRevision]=useState(0),[loading,setLoading]=useState(true),[denied,setDenied]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('')
 const lock=useRef(false)
 async function load(){setLoading(true);setError('');try{const r=await fetch(endpoint,{cache:'no-store'});if(r.status===401){setDenied(true);setState(null);return}const data=await r.json();if(!r.ok)throw Error(data.error);setDenied(false);setState(data.state);setRevision(data.revision)}catch(e){setError((e as Error).message)}finally{setLoading(false)}}
 useEffect(()=>{void load()},[])
 async function action(d:Record<string,unknown>){if(lock.current)return false;lock.current=true;setBusy(true);setError('');setNotice('');try{const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...d,revision})});const data=await r.json();if(!r.ok){if(r.status===409)await load();if(r.status===401){setDenied(true);setState(null)}throw Error(data.error)}setState(data.state);setRevision(data.revision);setNotice(d.action==='unsubscribe'?'Baja registrada para todos los talleres. Reservas intactas.':d.action==='campaign'?'Difusión simulada. No se ha enviado ningún mensaje.':'Guardado en la demostración privada.');return true}catch(e){setError((e as Error).message);return false}finally{lock.current=false;setBusy(false)}}
 if(loading&&!state)return <div className={styles.loading}>Preparando AriMar Experiencias…</div>
 if(denied)return <div className={styles.loading}><h1>Vista privada</h1><p>Accede con la contraseña habitual de administración.</p><Link className={styles.primary} href="/admin">Iniciar sesión</Link></div>
 if(!state)return <div className={styles.loading}><p>{error||'No se pudo cargar.'}</p><button className={styles.primary} onClick={load}>Reintentar</button></div>
 return <div className={styles.root}>
  {!preview&&<div style={{background:"#fff0cd",padding:"14px 18px",textAlign:"center"}}><a className={styles.primary} href="/admin/experiencias/reales">Gestionar inscripciones reales ↗</a></div>}
  <div className={styles.privateBar}><span><b>LABORATORIO PRIVADO</b> · Datos de prueba · Sin pagos ni envíos reales</span><div><Link href="/admin">Inicio administración</Link><Link href={preview?'/admin/experiencias':previewPath}>{preview?'Gestionar':'Simular vista de cliente'}</Link></div></div>
  {error&&<div role="alert" className={styles.error}>{error} <button onClick={load}>Actualizar datos</button></div>}
  {notice&&<div role="status" className={styles.notice}>{notice}<button onClick={()=>setNotice('')} aria-label="Cerrar aviso">×</button></div>}
  {preview?<Preview error={error} state={state} action={action} busy={busy} setNotice={setNotice}/>:<Admin revision={revision} state={state} action={action} busy={busy} reload={load} setNotice={setNotice}/>}
 </div>
}

function Preview({state:s,action,busy,error,setNotice}:{error:string,state:State,action:Action,busy:boolean,setNotice:(s:string)=>void}){
 const [filter,setFilter]=useState('Todas'),[selected,setSelected]=useState(''),[people,setPeople]=useState(1),[children,setChildren]=useState(0),[name,setName]=useState(''),[phone,setPhone]=useState(''),[email,setEmail]=useState(''),[marketing,setMarketing]=useState(false),[consent,setConsent]=useState(false),[done,setDone]=useState(''),[reviewToken,setReviewToken]=useState(''),[offerId,setOfferId]=useState('')
 useEffect(()=>{const q=new URLSearchParams(location.search);setReviewToken(q.get('review')||'');setOfferId(q.get('offer')||'');const hash=location.hash;if(hash.startsWith('#conv-'))setTimeout(()=>document.getElementById(hash.slice(1))?.scrollIntoView({block:'center'}),300)},[])
 const [,tick]=useState(0)
 useEffect(()=>{
  const timer=setInterval(()=>tick(t=>t+1),30000)
  return ()=>clearInterval(timer)
 },[])
 const {sessions,featured}=agenda(s)
 const cover=s.experiences.find(e=>e.id===featured?.experienceId)
 useEffect(()=>{
  const id=new URLSearchParams(location.search).get('fecha')
  const target=sessions.find(c=>c.id===id)
  if(target)select(target);else if(id)setNotice('Esta fecha ya no está disponible. Consulta la agenda.')
 },[])
 const selectedC=sessions.find(c=>c.id===selected),selectedE=s.experiences.find(e=>e.id===selectedC?.experienceId)
 const familyMode=!!selectedC&&family(selectedC),party=familyMode?2*people+children:people
 const categories=['Todas',...Array.from(new Set(sessions.map(c=>s.experiences.find(e=>e.id===c.experienceId)!.theme)))]
 const [payment]=useState(()=>typeof window==='undefined'?'':new URLSearchParams(window.location.search).get('pago')||'')
 const [paid,setPaid]=useState(false)
 const payer=s.bookings.find(b=>payment&&b.payToken===payment&&b.status==='pending'&&Date.parse(b.expires)>Date.now())
 const reviewBooking=s.bookings.find(b=>b.token===reviewToken&&b.status==='attended')
 const offer=s.bookings.find(b=>b.id===offerId&&b.offer)
 function select(c:Session){setSelected(c.id);setPeople(1);setChildren(0);setDone('');setConsent(false);setMarketing(false)}
 async function reserve(e:FormEvent){e.preventDefault();if(!selectedC||!consent)return;const wait=available(s,selectedC)<party;const referral=new URLSearchParams(location.search).get('ref')||'';if(await action({action:'book',sessionId:selectedC.id,waitOnly:wait,name,phone,email,people:party,familyUnits:familyMode?people:undefined,extraChildren:familyMode?children:undefined,whatsapp:marketing,referral})){setDone(wait?'Ya estás en la lista de espera de prueba. No tienes plaza confirmada.':'Solicitud de prueba registrada. Pendiente de pago simulado durante 24 horas.');setName('');setPhone('');setEmail('');setMarketing(false);setConsent(false)}}
 return <div className={styles.preview}>
 {payment&&<section className={styles.special}>
  <h2>{paid?'¡Pago de prueba completado!':'Pago de prueba'}</h2>
  {paid?<p>Tu inscripción está confirmada. El correo de confirmación está en Gestión → Correos.</p>:payer?<><p>{s.experiences.find(e=>e.id===s.sessions.find(c=>c.id===payer.sessionId)?.experienceId)?.title} · {payer.people} asistentes · {bookingRef(payer)}</p><p>Simulación sin dinero real. No se solicitan datos bancarios.</p><button className={styles.primary} disabled={busy} onClick={async()=>{if(await action({action:'simulatePayment',token:payment}))setPaid(true)}}>Simular pago de {money(bookingTotal(payer))}</button></>:<p>El enlace ya no está disponible o se ha utilizado.</p>}
  <p><a href="/admin/experiencias#correos">Ver correos de prueba ↗</a></p>
 </section>}
 {reviewToken&&<section className={styles.special}><h2>Tu opinión cuenta</h2>{reviewBooking?<ReviewForm token={reviewToken} action={action} busy={busy}/>:<p>Este enlace de muestra no está disponible o ya se ha utilizado.</p>}<Link href={previewPath}>Volver a las experiencias</Link></section>}
 {offerId&&<section className={styles.special}><h2>Una nueva fecha para ti</h2>{offer?<><p>Propuesta de cambio a {dateLabel(s.sessions.find(c=>c.id===offer.offer)!.date)} · {s.sessions.find(c=>c.id===offer.offer)!.time}. {offer.status==='waitlist'?'Sigues en espera hasta aceptar. La propuesta está sujeta a disponibilidad.':'Tu plaza actual se conserva hasta aceptar.'}</p><button className={styles.primary} disabled={busy} onClick={()=>action({action:'accept',id:offer.id,accept:true})}>Aceptar cambio de prueba</button> <button className={styles.secondary} disabled={busy} onClick={()=>action({action:'accept',id:offer.id,accept:false})}>Rechazar</button></>:<p>No hay una propuesta activa.</p>}<p><Link href={previewPath}>Volver</Link></p></section>}
 <section className={styles.hero}>
  <div className={styles.heroCopy}><div className={styles.wordmark}><b>AriMar</b><span>EXPERIENCIAS</span></div><p className={styles.kicker}>PLAYA DE ARINAGA · GRAN CANARIA</p><h1>Hay sabores<br/>que se <em>viven.</em></h1><p>Una mesa, buenas manos y nuevas historias. Ven a cocinar, descubrir y compartir una experiencia gastronómica 100 % sin gluten.</p><a className={styles.heroCta} href="#agenda">Encuentra tu próxima experiencia <span>↘</span></a><div className={styles.heroFoot}>Grupos reducidos <span/> Recetario <span/> Degustación</div></div>
  <div className={styles.heroPhoto}><Photo src={cover?.image||photo('hero')} alt={cover?.title||'Manos preparando una masa'}/>{featured&&cover?<button className={styles.nextDate} onClick={()=>select(featured)}><small>PRÓXIMA EXPERIENCIA · {seats(s,featured)}</small><strong>{cover.title} ↗</strong><span>{dateLabel(featured.date)} · {featured.time} h · {money(featured.price)} {tariff(featured)}</span></button>:<a className={styles.nextDate} href="#agenda">{sessions.length?'Plazas agotadas · Ver listas de espera ↘':'Próximamente, nuevas fechas'}</a>}<div className={styles.stamp}>100%<br/><small>SIN GLUTEN</small></div></div>
 </section>
 <div className={styles.strip}><span>Aprende haciendo.</span><span>Disfruta sin gluten.</span><span>Comparte alrededor de la mesa.</span></div>
 <section id="agenda" className={styles.section}>
  <div className={styles.sectionHeading}><div><p className={styles.kicker}>LA AGENDA DE ARIMAR</p><h2>¿Qué te apetece <em>vivir?</em></h2></div><p>Escoge el plan que te despierte el apetito. No necesitas experiencia, solo ganas de disfrutar.</p></div>
  <div className={styles.filters}>{categories.map(f=><button key={f} onClick={()=>setFilter(f)} aria-pressed={filter===f} className={filter===f?styles.activeFilter:''}>{f}</button>)}</div>
  {featured&&filter==='Todas'&&(()=>{const e=s.experiences.find(e=>e.id===featured.experienceId)!;return <article id={'conv-'+featured.id} className={styles.featured}><div className={styles.featurePhoto}><Photo src={e.image} alt={e.title+' · fotografía ilustrativa'}/><span className={styles.featureTag}>PRÓXIMA · {e.theme}</span></div><div className={styles.featureContent}><p className={styles.kicker}>{dateLabel(featured.date)} · {featured.time} h</p><h3>{e.title}</h3><p className={styles.subtitle}>{e.subtitle}</p><p>{e.description}</p><div className={styles.menuPreview}>{e.menu.slice(0,3).map((m,i)=><span key={m}><b>0{i+1}</b> {m}</span>)}</div><div className={styles.eventBottom}><div><strong>{money(featured.price)}</strong><small> {tariff(featured)} · {e.duration/60} h</small>{family(featured)&&<span className={styles.seats}>Niño extra: {money(featured.familyExtra||0)}</span>}<span className={styles.seats}>{seats(s,featured)}</span></div><button className={styles.primary} onClick={()=>select(featured)}>{'Quiero vivirlo'}</button></div><Share c={featured} e={e}/></div></article>})()}
  <div className={styles.eventGrid}>{sessions.filter(c=>(filter!=='Todas'||c.id!==featured?.id)&&(filter==='Todas'||s.experiences.find(e=>e.id===c.experienceId)?.theme===filter)).map(c=>{const e=s.experiences.find(e=>e.id===c.experienceId)!;return <article id={'conv-'+c.id} key={c.id} className={styles.event}><div className={styles.eventPhoto}><Photo src={e.image} alt={e.title+' · imagen ilustrativa'}/><span>{e.theme}</span></div><div className={styles.eventBody}><p className={styles.kicker}>{dateLabel(c.date)} · {c.time} h</p><h3>{e.title}</h3><p>{e.subtitle}</p><div className={styles.eventBottom}><div><strong>{money(c.price)}</strong><small> {tariff(c)}</small>{family(c)&&<span className={styles.seats}>Niño extra: {money(c.familyExtra||0)}</span>}<span className={styles.seats}>{seats(s,c)} · {e.duration/60} h</span></div><button className={styles.primary} onClick={()=>select(c)}>{canBook(s,c)?'Ver experiencia':'Lista de espera'}</button></div><Share c={c} e={e}/></div></article>})}</div>
  {sessions.length===0&&<p>No hay convocatorias de muestra abiertas.</p>}
 </section>
 <section className={styles.ritual}><div><p className={styles.kicker}>UNA EXPERIENCIA, TRES MOMENTOS</p><h2>De la primera cuchara<br/>al <em>último bocado.</em></h2></div><div className={styles.ritualSteps}>{[['01','Descubre','Conoce los ingredientes, las técnicas y los pequeños secretos de cada receta.'],['02','Cocina','Ponte el delantal. En grupos pequeños, tú eres parte de la cocina.'],['03','Disfruta','Compartimos lo preparado, el maridaje indicado y las recetas para repetir en casa.']].map(([n,t,d])=><div key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></div>)}</div></section>
 <section className={styles.section}><div className={styles.sectionHeading}><div><p className={styles.kicker}>MOMENTOS QUE SABEN BIEN</p><h2>Esto se vive <em>juntos.</em></h2></div><p>Imágenes de inspiración y de nuestra cocina. Aquí irán las fotografías autorizadas de las experiencias realizadas.</p></div><div className={styles.gallery}>{s.gallery.map(g=><figure key={g.id}><Photo src={g.image} alt={g.caption}/><figcaption>{g.caption}</figcaption></figure>)}</div><p className={styles.credit}>Fotografías de muestra: Pexels y archivo AriMar. No representan asistentes reales de nuestros talleres.</p></section>
 <section className={styles.opinions}><p className={styles.kicker}>VOCES DE LA MESA</p><h2>Lo que se queda <em>contigo.</em></h2>{s.reviews.filter(r=>r.public).length?<div className={styles.reviewGrid}>{s.reviews.filter(r=>r.public).map(r=><article key={r.id}><p className={styles.stars}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</p><blockquote>{r.comment||'Valoración sin comentario'}</blockquote><b>{r.name} · asistencia de prueba verificada</b><small>{s.experiences.find(e=>e.id===r.experienceId)?.title}</small></article>)}</div>:<p className={styles.emptyReview}>Las opiniones llegarán de quienes compartan nuestra mesa. Sin testimonios inventados.</p>}</section>
 <section className={styles.section}><div className={styles.sectionHeading}><div><p className={styles.kicker}>ANTES DE VENIR</p><h2>Lo que necesitas saber.</h2></div></div><div className={styles.faq}>{[['¿Necesito saber cocinar?','No. Las experiencias se plantean para todos los niveles y se explican paso a paso.'],['¿Son sin gluten?','AriMar es una cocina 100 % sin gluten. Consulta cualquier otra alergia antes de reservar.'],['¿Dónde se realizan?','En AriMar, Avenida Polizón 67, Playa de Arinaga.'],['¿Y si se agotan las plazas?','Puedes solicitar que te avisemos de otra convocatoria sin pagar por adelantado.']].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
 <footer className={styles.finalCta}><div><p className={styles.kicker}>ARIMAR EXPERIENCIAS</p><h2>El siguiente recuerdo<br/>empieza en la cocina.</h2></div><a href="#agenda" className={styles.heroCta}>Explorar experiencias ↗</a></footer>
 {selectedC&&selectedE&&<div className={styles.overlay} onClick={()=>!busy&&setSelected('')}><section role="dialog" aria-modal="true" aria-labelledby="book-title" className={styles.modal} onClick={e=>e.stopPropagation()}><button className={styles.close} onClick={()=>setSelected('')} disabled={busy} aria-label="Cerrar">×</button><Photo src={selectedE.image} alt={selectedE.title} cls={styles.modalPhoto}/><div className={styles.modalBody}><p className={styles.kicker}>{selectedE.theme} · DEMO PRIVADA</p><h2 id="book-title">{selectedE.title}</h2><p>{dateLabel(selectedC.date)} · {selectedC.time} h · {selectedE.duration/60} horas</p><Share c={selectedC} e={selectedE}/><p>{selectedE.description}</p><h3>Lo que cocinaremos</h3><ol>{selectedE.menu.map(m=><li key={m}>{m}</li>)}</ol><p>Degustación y recetario incluidos según convocatoria.</p>{done?<div className={styles.done}><b>{done}</b><p>No se ha cobrado ni enviado ningún mensaje. <a href="/admin/experiencias#correos"><u>Ver correo de prueba ↗</u></a></p><button className={styles.primary} onClick={()=>setSelected('')}>Volver a la agenda</button></div>:<form className={styles.form} onSubmit={reserve}><p className={styles.callout} aria-live="polite"><b>{seats(s,selectedC)}</b> · {selectedC.capacity} asistentes como máximo. {available(s,selectedC)<party&&'Tu grupo queda en espera, sin cobro. Podremos proponerte otra fecha.'}</p><Field label={familyMode?'Adulto + niño (parejas familiares)':'Participantes'}><div className={styles.stepper}><button type="button" onClick={()=>setPeople(p=>Math.max(1,p-1))} disabled={people<=1}>−</button><b>{people}</b><button type="button" onClick={()=>setPeople(p=>p+1)} disabled={party+(familyMode?2:1)>Math.min(selectedC.capacity,12)}>+</button></div></Field>{familyMode&&<><Field label={'Niños adicionales · '+money(selectedC.familyExtra||0)}><div className={styles.stepper}><button type="button" onClick={()=>setChildren(p=>Math.max(0,p-1))} disabled={children<=0}>−</button><b>{children}</b><button type="button" onClick={()=>setChildren(p=>p+1)} disabled={party>=Math.min(selectedC.capacity,12)}>+</button></div></Field><p>{party} asistentes · {money(selectedC.price)} por adulto + niño</p></>}<Field label="Nombre de prueba"><input value={name} onChange={e=>setName(e.target.value)} required placeholder="Participante demo" maxLength={100}/></Field><Field label="Móvil de prueba"><input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} required placeholder={samplePhone} maxLength={25}/></Field><Field label="Correo obligatorio para gestionar la reserva (de prueba)"><input required placeholder="ejemplo@example.org" type="email" value={email} onChange={e=>setEmail(e.target.value)} maxLength={150}/></Field><label className={styles.check}><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} required/> Entiendo que esta es una demostración y no utilizaré datos reales.</label><label className={styles.check}><input type="checkbox" checked={marketing} onChange={e=>setMarketing(e.target.checked)}/> Quiero recibir novedades de cursos de AriMar por WhatsApp (opcional). Puedo darme de baja respondiendo BAJA.</label><div className={styles.total}><span>{available(s,selectedC)<party?'Lista de espera · sin pago':'Importe de prueba'}</span><strong>{money(available(s,selectedC)<party?0:quote(selectedC,people,children))}</strong></div>{error&&<p role="alert">{error}</p>}<button className={styles.primary} disabled={busy||!consent}>{available(s,selectedC)<party?'Apuntarme a la lista de espera':'Solicitar plazas de prueba'}</button></form>}</div></section></div>}
 </div>
}
function ReviewForm({token,action,busy}:{token:string,action:Action,busy:boolean}){
 const [scores,setScores]=useState([0,0,0,0,0]),[comment,setComment]=useState(''),[suggestion,setSuggestion]=useState(''),[interest,setInterest]=useState(''),[consent,setConsent]=useState(false)
 return <form className={styles.form} onSubmit={e=>{e.preventDefault();void action({action:'review',token,scores,comment,suggestion,interest,consent})}}>{['Valoración general','Explicaciones','Elaboraciones','Ambiente','Calidad-precio'].map((q,i)=><div key={q}><b>{q}</b><div className={styles.rating}>{[1,2,3,4,5].map(n=><button type="button" aria-label={q+' '+n+' estrellas'} aria-pressed={scores[i]===n} key={n} onClick={()=>setScores(v=>v.map((x,j)=>i===j?n:x))} className={scores[i]>=n?styles.rated:''}>★</button>)}</div></div>)}<Field label="Tu opinión"><textarea value={comment} onChange={e=>setComment(e.target.value)} maxLength={1000}/></Field><Field label="Sugerencias privadas"><textarea value={suggestion} onChange={e=>setSuggestion(e.target.value)} maxLength={1000}/></Field><Field label="¿Qué experiencia te gustaría hacer?"><input value={interest} onChange={e=>setInterest(e.target.value)} maxLength={300}/></Field><label className={styles.check}><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> Autorizo mostrar mi nombre de pila, puntuación general y comentario en esta demo.</label><button className={styles.primary} disabled={busy||scores.some(x=>x===0)}>Enviar valoración de prueba</button></form>
}
function Mailbox({s}:{s:State}){
 const scheduled=scheduledReminders(s)
 const mail=[...(s.mail||[])].reverse()
 return <section><h2>Correos de inscripción</h2>
  <p className={styles.muted}>Bandeja de prueba · Estos correos se crean automáticamente y solo se muestran aquí. El enlace de pago simula el cobro.</p>
  <details className={styles.panel}>
   <summary>Ver las {reminderVersions.length} versiones del recordatorio</summary>
   <p>Para reconocer a quien vuelve, comprobamos el correo y el nombre de una asistencia anterior. Admitimos «Ana» por «Ana García» si no hay dudas. Si el mismo correo también figura con «Ana Ruiz», usamos el saludo general para «Ana». La fecha, la hora, las plazas y la dirección se añaden a cada mensaje.</p>
   {reminderVersions.map(v=><details key={v.id} className={styles.offer}>
    <summary>{v.subject}</summary>
    <p><b>Bienvenida</b><br/>{v.intro}</p>
    <p><b>Si ya vino</b><br/>{v.back}</p>
    <p><b>Despedida</b><br/>{v.close}</p>
   </details>)}
  </details>
  <h3>Recordatorios programados · {scheduled.length}</h3>
  <p className={styles.muted}>La mañana anterior al taller, solo para reservas confirmadas. Abre una reserva para ver el correo de prueba.</p>
  {scheduled.map(({day,mail:m})=><details key={m.reminderKey} className={styles.panel}>
   <summary>{dateLabel(day)} · {s.bookings.find(b=>b.id===m.bookingId)?.email} · {m.subject}</summary>
   <p className={styles.letter}>{m.body}</p>
  </details>)}
  <h3>Correos generados</h3>
  {!mail.length&&<p className={styles.callout}>Haz una inscripción de prueba para ver el primer correo.</p>}
  <div className={styles.adminGrid}>{mail.map((m,i)=>{
   const b=s.bookings.find(x=>x.id===m.bookingId)
   const active=b&&m.payToken&&b.payToken===m.payToken&&b.status==='pending'&&Date.parse(b.expires)>Date.now()
   return <article className={styles.panel} key={i}>
    <small>{new Date(m.created).toLocaleString('es-ES',{timeZone:'Atlantic/Canary'})} · Para {b?.email}</small>
    <h3>{m.subject}</h3><p className={styles.letter}>{m.body}</p>
    {m.payToken&&(active?<a className={styles.primary} href={previewPath+'?pago='+m.payToken}>Pagar {money(bookingTotal(b))} · Simulación ↗</a>:<span className={styles.tag}>Enlace inactivo</span>)}
   </article>
  })}</div>
 </section>
}

function Broadcast({s,action,busy}:{s:State,action:Action,busy:boolean}){
 const [course,setCourse]=useState(''),[segment,setSegment]=useState('all'),[message,setMessage]=useState(''),[search,setSearch]=useState('')
 const contacts=audience(s,segment,course)
 const query=search.trim().toLowerCase()
 const matches=contacts.filter(b=>b.name.toLowerCase().includes(query)||(query.replace(/\D/g,'')&&phoneKey(b.phone).includes(query.replace(/\D/g,''))))
 return <section><h2>Difusión por WhatsApp</h2>
  <p className={styles.muted}>Solo quienes han aceptado recibir novedades por WhatsApp. Una comunicación individual por número. Los permisos genéricos anteriores quedan excluidos.</p>
  <div className={styles.filterRow}>
   <Field label="Experiencia"><select value={course} onChange={e=>setCourse(e.target.value)}><option value="">Todas las experiencias</option>{s.experiences.map(e=><option key={e.id} value={e.id}>{e.title}</option>)}</select></Field>
   <Field label="Destinatarios"><select value={segment} onChange={e=>setSegment(e.target.value)}><option value="all">Todos los suscritos activos, incluida la espera</option><option value="registered">Inscritos sin lista de espera</option><option value="attended">Solo quienes asistieron</option></select></Field>
  </div>
  <div className={styles.adminGrid}>
   <article className={styles.panel}>
    <Field label="Novedad"><textarea maxLength={700} rows={5} value={message} onChange={e=>setMessage(e.target.value)} placeholder="¡Abrimos una nueva fecha para cocinar en familia!"/></Field>
    <p className={styles.bubble}>{broadcastText(message||'Tu mensaje aparecerá aquí.')}</p>
    <button className={styles.primary} disabled={busy||!contacts.length||!message.trim()} onClick={async()=>{
     if(await action({action:'campaign',course,segment,message}))setMessage('')
    }}>Simular difusión a {contacts.length} números</button>
    <small>Solo se guarda la simulación. No se envían mensajes.</small>
   </article>
   <article className={styles.panel}>
    <h3>Suscripciones · {contacts.length}</h3>
    <Field label="Buscar para tramitar una baja"><input type="search" placeholder="Nombre o móvil" value={search} onChange={e=>setSearch(e.target.value)}/></Field>
    <small>La búsqueda solo filtra este listado. Si te responden BAJA, elimina la suscripción del número en todos los talleres.</small>
    {!matches.length&&<p>No hay suscriptores en esta selección.</p>}
    {matches.map(b=><div key={b.id} className={styles.offer}>
     <b>{b.name} · {b.phone}</b>
     <small>Autorizó WhatsApp el {new Date(b.whatsappAt!).toLocaleString('es-ES',{timeZone:'Atlantic/Canary'})}</small>
     <button className={styles.secondary} disabled={busy} onClick={()=>{
      if(confirm('¿Dar de baja a '+b.phone+' en todos los talleres? Se conservarán sus reservas.'))void action({action:'unsubscribe',id:b.id})
     }}>Dar de baja de WhatsApp</button>
    </div>)}
   </article>
  </div>
  {!!s.campaigns?.length&&<><h3>Simulaciones anteriores</h3>{[...s.campaigns].reverse().map((c,i)=><details key={i} className={styles.panel}><summary>{new Date(c.created).toLocaleString('es-ES',{timeZone:'Atlantic/Canary'})} · {c.count} destinatarios · Sin enviar</summary><p className={styles.letter}>{c.text}</p></details>)}</>}
 </section>
}

const mainSections=['Agenda','Inscripciones','Talleres']
const otherSections=['Correos','WhatsApp','Opiniones','Galería','Rentabilidad']
const currentSection=()=>[...mainSections,...otherSections].find(t=>typeof window!=='undefined'&&window.location.hash==='#'+t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''))||'Agenda'
function Admin({state:s,action,busy,reload,setNotice,revision}:{revision:number,state:State,action:Action,busy:boolean,reload:()=>void,setNotice:(s:string)=>void}){
 const [published,setPublished]=useState<RealSummary[]>([]),[opening,setOpening]=useState(false),[review,setReview]=useState<Session|null>(null),[reason,setReason]=useState('')
 useEffect(()=>{
  let active=true
  void fetch('/api/navidad/admin/talleres',{cache:'no-store'}).then(r=>r.json()).then(data=>{if(active)setPublished(Array.isArray(data.list)?data.list:[])}).catch(()=>{if(active)setPublished([])})
  return ()=>{active=false}
 },[s])
 const christmas=published.find(x=>x.id===christmasKey)
 async function openReal(c:Session){
  if(opening)return
  setOpening(true);setReason('')
  try{
   const r=await fetch('/api/navidad/admin/talleres',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:c.id,revision,confirm:true})})
   const result=await r.json()
   if(!r.ok)throw Error(result.error)
   window.location.assign(managementUrl(result.id))
  }catch(e){setReason((e as Error).message);setOpening(false)}
 }
 const [query,setQuery]=useState(''),[more,setMore]=useState(false)
 const [tab,setTab]=useState(currentSection),[editExp,setEditExp]=useState<Experience|null>(null),[editSession,setEditSession]=useState<Session|null>(null),[sessionFilter,setSessionFilter]=useState('all'),[statusFilter,setStatusFilter]=useState('all'),[offerTarget,setOfferTarget]=useState<Record<string,string>>({}),[message,setMessage]=useState(''),[galleryImage,setGalleryImage]=useState(photo('equipo')),[galleryCaption,setGalleryCaption]=useState('')
 const pending=s.bookings.filter(b=>b.status==='pending'&&Date.parse(b.expires)>Date.now()),confirmed=s.bookings.filter(b=>['confirmed','attended','absent'].includes(b.status)),wait=s.bookings.filter(b=>b.status==='waitlist'||(b.status==='pending'&&Date.parse(b.expires)<=Date.now()))
 const sessionBy=(id:string)=>s.sessions.find(c=>c.id===id)!,expBy=(id:string)=>s.experiences.find(e=>e.id===id)!
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Atlantic/Canary'}).format(new Date())
 const sorted=[...s.sessions].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
 const live=sorted.filter(c=>c.status==='open'&&c.date>=today)
 const drafts=sorted.filter(c=>c.status==='draft')
 const past=sorted.filter(c=>!live.includes(c)&&c.status!=='draft').reverse()
 const normalized=(v:string)=>v.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const matches=s.bookings.map(b=>b.status==='pending'&&Date.parse(b.expires)<=Date.now()?{...b,status:'waitlist' as const}:b)
  .filter(b=>(sessionFilter==='all'||b.sessionId===sessionFilter)&&(statusFilter==='all'||b.status===statusFilter||(statusFilter==='paid'&&['confirmed','attended','absent'].includes(b.status))))
  .filter(b=>[b.name,b.phone,b.email,bookingRef(b)].some(v=>normalized(v||'').includes(normalized(query)))||
    (/^[+0-9 ()-]+$/.test(query)&&query.replace(/\D/g,'').length>0&&phoneKey(b.phone).includes(query.replace(/\D/g,''))))
 function go(section:string,session='all',status='all'){
  setMore(false);setTab(section);setQuery('');setSessionFilter(session);setStatusFilter(status)
  const hash=section==='Agenda'?'':'#'+normalized(section)
  window.history.replaceState(null,'',location.pathname+location.search+hash)
  document.getElementById('experience-nav')?.scrollIntoView?.({block:'nearest'})
 }
 function textFor(b:Booking,kind:string){const c=sessionBy(b.sessionId),e=expBy(c.experienceId),prefix='DEMO · Hola, '+b.name.split(' ')[0]+'. Somos AriMar Experiencias. ',base=window.location.origin+previewPath;let text='';if(kind==='confirm')text='Tu inscripción '+bookingRef(b)+' en '+e.title+' está confirmada: '+dateLabel(c.date)+' a las '+c.time+' h, '+b.people+' plazas.';if(kind==='pay')text='Tu solicitud '+bookingRef(b)+' está pendiente de pago ('+money(bookingTotal(b))+'). '+(b.payToken?'Enlace privado de prueba: '+base+'?pago='+b.payToken:'Sin enlace para esta solicitud anterior.');if(kind==='remind')text='Te recordamos tu experiencia '+e.title+' el '+dateLabel(c.date)+' a las '+c.time+' h en Avenida Polizón 67, Arinaga.';if(kind==='review')text='Gracias por compartir nuestra mesa. Valora tu experiencia aquí: '+base+'?review='+encodeURIComponent(b.token)+' (enlace de prueba privado).';if(kind==='offer')text='Tenemos otra fecha para '+e.title+': '+dateLabel(sessionBy(b.offer).date)+' a las '+sessionBy(b.offer).time+' h. Acepta o rechaza aquí: '+base+'?offer='+encodeURIComponent(b.id)+' (enlace privado). '+(b.status==='waitlist'?'Sigues en espera. Plazas sujetas a disponibilidad.':'Tu plaza original se mantiene hasta aceptar.');if(kind==='recipe')text='Gracias por venir. '+(e.recipeUrl?'Aquí tienes el recetario: '+e.recipeUrl:'El recetario todavía no está disponible.');setMessage(prefix+text)}
 async function saveExp(e:FormEvent){e.preventDefault();if(editExp&&await action({...editExp,action:'experience',menu:editExp.menu.join('\n')}))setEditExp(null)}
 async function saveSession(e:FormEvent){e.preventDefault();if(editSession&&await action({...editSession,action:'session'})){if(editSession.status==='draft')setNotice('Borrador guardado. Lo encontrarás en Agenda → Borradores.');setEditSession(null)}}
 return <main className={styles.admin}>
 <header className={styles.adminHero}><h1>AriMar <em>Experiencias</em></h1><button className={styles.share} onClick={reload}>Actualizar</button></header>
 <nav id="experience-nav" aria-label="Gestión de talleres" className={styles.navMain}>
  {mainSections.map(t=><button key={t} aria-pressed={tab===t} onClick={()=>go(t)}>{t}</button>)}
  <button aria-expanded={more} aria-controls="extra-sections" aria-pressed={otherSections.includes(tab)} onClick={()=>setMore(!more)}>Más {more?'▴':'▾'}</button>
 </nav>
 <div id="extra-sections" hidden={!more}><div className={styles.navExtra}>
  {otherSections.map(t=><button key={t} aria-pressed={tab===t} onClick={()=>go(t)}>{t}</button>)}
 </div></div>
 {tab==='Agenda'&&<section>
 <div className={styles.sectionHead}><h2>Próximas fechas</h2><button className={styles.primary} onClick={()=>s.experiences.length?setEditSession(blankSession(s.experiences[0].id)):(go('Talleres'),setEditExp({...blankExp}))}>{s.experiences.length?'+ Nueva fecha':'+ Crear taller'}</button></div>
 {!live.length&&<p className={styles.callout}>No hay fechas abiertas. Puedes abrir un borrador o programar una nueva fecha.</p>}
 {[live,drafts,past].map((group,i)=>{
  if(!group.length)return null
  const cards=<div className={styles.adminGrid}>{group.map(c=>{const e=expBy(c.experienceId),used=occupied(s,c.id)
   if(c.id==='du-1')return <article key={c.id} className={styles.panel}>
    <div className={styles.sessionTop}><Photo src={e.image} alt={e.title}/><div>
     <p className={styles.kicker}>17 de diciembre · 18:00 h</p>
     <h3>Dulces navideños en familia</h3>
     <span className={styles.tag}>Inscripciones reales{christmas?.closed?' · Cerradas':''}</span>
    </div></div>
    {christmas&&<>
     <div className={styles.progress}><i style={{width:100*christmas.confirmed/christmas.capacity+'%'}}/></div>
     <p><b>{christmas.confirmed} de {christmas.capacity} plazas confirmadas</b></p>
     <p>Solicitudes pendientes · {christmas.requests}　Grupos en espera · {christmas.waiting}</p>
    </>}
    <a className={styles.primary} href="/admin/taller-navidad">Inscripciones y asistencia ↗</a>
    <div className={styles.actions}>
     <a className={styles.share} href="/taller-navidad" target="_blank" rel="noreferrer">Ver formulario real ↗</a>
     <button className={styles.share} onClick={()=>setEditSession({...c,id:'',date:'',status:'draft'})}>Repetir en otra fecha</button>
    </div>
    <details className={styles.extras}><summary>Opciones de prueba</summary>
     <button className={styles.share} onClick={()=>go('Inscripciones',c.id)}>Ver inscripciones de prueba</button>
     <button className={styles.secondary} onClick={()=>setEditSession({...c})}>Editar fecha de prueba</button>
    </details>
   </article>
   return <article key={c.id} className={styles.panel}><div className={styles.sessionTop}><Photo src={e.image} alt={e.title}/><div><p className={styles.kicker}>{dateLabel(c.date)} · <span style={{whiteSpace:"nowrap"}}>{c.time} h</span></p><h3>{e.title}</h3><span className={styles.tag}>{({draft:'Borrador',open:c.date<today?'Pasada · Sin finalizar':!e.active?'Taller oculto':!canBook(s,c)?'Agotado':c.date===today?'Hoy':'Abierta',finished:'Finalizada',cancelled:'Cancelada'})[c.status]}</span></div></div><div className={styles.progress}><i style={{width:Math.min(100,used/c.capacity*100)+'%'}}/></div><p><b>{used} de {c.capacity} plazas ocupadas</b> · {money(c.price)} {tariff(c)}</p>
 <div className={styles.countRow}>
 {([['confirmed','Confirmadas',confirmed],['pending','Pendientes de pago',pending],['waitlist','En espera',wait]] as const).map(([v,label,list])=>{
  const count=list.filter(b=>b.sessionId===c.id).reduce((n,b)=>n+b.people,0)
  return <button key={v} disabled={!count} onClick={()=>go('Inscripciones',c.id,v==='confirmed'?'paid':v)}><b>{count}</b> {label}</button>
 })}
 </div>
 {published.some(x=>x.id==='curso-'+c.id)?<a className={styles.secondary} href={managementUrl('curso-'+c.id)}>Gestionar lista real ↗</a>:e.active&&i!==2&&upcoming(c)&&<button className={styles.secondary} onClick={()=>{setReason('');setReview(c)}}>Abrir inscripciones reales</button>}
 <div className={styles.actions}>
 {c.status!=='draft'&&<button className={styles.primary} onClick={()=>go('Inscripciones',c.id)}>Pasar lista de prueba</button>}
 <button className={c.status==='draft'?styles.primary:styles.secondary} onClick={()=>setEditSession({...c})}>Editar fecha</button>
 <button className={styles.share} onClick={()=>setEditSession({...c,id:'',date:'',status:'draft'})}>Repetir en otra fecha</button>
 </div>
 {waiting(s,c.id)>0&&<div className={styles.callout}>
 <b>{waiting(s,c.id)>=c.capacity?'Hay demanda para otro turno completo.':'Hay personas esperando.'}</b>
 <div className={styles.actions}><button className={styles.share} onClick={()=>{go('Inscripciones',c.id,'waitlist')}}>Ver lista de espera ↗</button></div>
 <p>Repite el taller y abre la nueva fecha para preparar avisos por orden de inscripción. Los grupos se mantienen juntos.</p>
 {s.sessions.map(target=>{
  const groups=waitingGroups(s,c,target)
  if(!groups.length)return null
  return <button key={target.id} className={styles.secondary} disabled={busy} onClick={async()=>{
   if(await action({action:'inviteWaiting',source:c.id,target:target.id})){
    go('Inscripciones',c.id,'waitlist');setNotice('Propuestas preparadas. Revisa cada mensaje de cambio. No se ha enviado nada.')
   }
  }}>Preparar avisos · {dateLabel(target.date)} {target.time} · {groups.reduce((n,b)=>n+b.people,0)} personas</button>
 })}
 </div>}</article>})}</div>
  return i===0?<div key="live">{cards}</div>:<details key={i} className={styles.extras}><summary>{i===1?'Borradores':'Fechas anteriores y canceladas'} · {group.length}</summary>{cards}</details>
 })}
 <details className={styles.extras}><summary>Resumen de las fechas de prueba</summary>
 <div className={styles.kpis}>{[['Convocatorias abiertas',s.sessions.filter(c=>c.status==='open').length],['Plazas confirmadas',confirmed.reduce((n,b)=>n+b.people,0)],['Plazas pendientes',pending.reduce((n,b)=>n+b.people,0)],['Personas en espera',wait.reduce((n,b)=>n+b.people,0)],['Cobros simulados',money(confirmed.reduce((n,b)=>n+bookingTotal(b),0))]].map(([l,v])=><div key={l}><small>{l}</small><strong>{v}</strong></div>)}</div>
 </details></section>}
 {tab==='Talleres'&&<section><div className={styles.sectionHead}><h2>Mis talleres</h2><button className={styles.primary} onClick={()=>setEditExp({...blankExp})}>+ Crear taller</button></div><div className={styles.adminGrid}>{s.experiences.map(e=><article key={e.id} className={styles.panel}><div className={styles.sessionTop}><Photo src={e.image} alt={e.title}/><div><p className={styles.kicker}>{e.theme}</p><h3>{e.title}</h3><p>{e.active?'Visible en demo':'Oculta'} · {e.duration} min</p></div></div><p>{e.description}</p><p>{e.menu.length} elaboraciones · {e.recipeUrl?'Recetario vinculado':'Sin recetario'}</p><div className={styles.actions}><button className={styles.secondary} onClick={()=>setEditExp({...e,menu:[...e.menu]})}>Editar taller</button><button className={styles.primary} onClick={()=>{go('Agenda');setEditSession(blankSession(e.id))}}>Añadir fecha</button></div></article>)}</div></section>}
 {tab==='Inscripciones'&&<section><div className={styles.sectionHead}><h2>Inscripciones y asistencia</h2></div><div className={styles.filterRow}><Field label="Taller y fecha"><select value={sessionFilter} onChange={e=>setSessionFilter(e.target.value)}><option value="all">Todas</option>{s.sessions.map(c=><option key={c.id} value={c.id}>{c.date.split('-').reverse().join('/')} · {c.time} · {expBy(c.experienceId).title}</option>)}</select></Field><Field label="Estado"><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="all">Todos</option><option value="paid">Con pago confirmado</option>{Object.entries(statuses).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field></div><div className={styles.findRow}>
 <input type="search" aria-label="Buscar inscripción" placeholder="Buscar por nombre o móvil" value={query} onChange={ev=>setQuery(ev.target.value)}/>
 {(query||statusFilter!=='all'||sessionFilter!=='all')&&<button className={styles.share} onClick={()=>go('Inscripciones')}>Quitar filtros</button>}
 </div>
 <p className={styles.muted} role="status">{matches.length} {matches.length===1?'reserva':'reservas'} · {matches.reduce((n,b)=>n+b.people,0)} {matches.reduce((n,b)=>n+b.people,0)===1?'persona':'personas'}</p>
 {!matches.length&&s.bookings.length>0&&<p className={styles.callout}>No hay reservas con estos filtros.</p>}
 <div className={styles.adminGrid}>{matches.map(b=>{const c=sessionBy(b.sessionId),e=expBy(c.experienceId);const options=s.sessions.filter(x=>upcoming(x)&&x.id!==c.id&&x.experienceId===c.experienceId&&x.status==='open'&&available(s,x)>=b.people);return <article key={b.id} className={styles.panel}><div className={styles.sectionHead}><div><small>{bookingRef(b)}</small><h3>{b.name}</h3></div><span className={styles.tag}>{statuses[b.status]}</span></div><p>{e.title} · {dateLabel(c.date)} · {c.time}</p><p><b>{b.people} {b.people===1?'plaza':'plazas'} · {money(bookingTotal(b))}</b>{b.familyUnits!==undefined&&<span> · {b.familyUnits} adulto + niño, {b.extraChildren||0} niño(s) extra</span>}</p>{b.status==='pending'&&<p>Retención hasta {new Date(b.expires).toLocaleString('es-ES',{timeZone:'Atlantic/Canary'})}</p>}<div className={styles.actions+' '+styles.roll}>{['pending','waitlist'].includes(b.status)&&<button disabled={busy||available(s,c)+(b.status==='pending'?b.people:0)<b.people} className={styles.primary} onClick={()=>{if(confirm('¿Simular pago recibido? No se realizará ningún cobro.'))void action({action:'booking',id:b.id,status:'confirmed',paid:true})}}>Confirmar pago demo</button>}{b.status==='absent'&&<button className={styles.primary} disabled={busy} onClick={()=>action({action:'booking',id:b.id,status:'attended'})}>Llegó tarde · Marcar asistencia</button>}
 {b.status==='attended'&&<button className={styles.secondary} disabled={busy} onClick={()=>{if(confirm('¿Cambiar a «No asistió»? Se desactivará el enlace de valoración y se ocultará su opinión si la hubiera.'))void action({action:'booking',id:b.id,status:'absent'})}}>Corregir a «No asistió»</button>}
 {b.status==='confirmed'&&<><button className={styles.primary} disabled={busy} onClick={()=>action({action:'booking',id:b.id,status:'attended'})}>Asistió</button><button className={styles.secondary} disabled={busy} onClick={()=>action({action:'booking',id:b.id,status:'absent'})}>No asistió</button></>}</div>
 <details className={styles.extras} open={!!b.offer}><summary>Contacto y opciones</summary>
 <p>{b.phone} {b.email&&' · '+b.email}</p>{b.referral&&<p>Origen referido: {b.referral}</p>}
 <div className={styles.actions}>{['pending','waitlist','confirmed'].includes(b.status)&&<button className={styles.secondary} disabled={busy} onClick={()=>{if(confirm('¿Cancelar esta inscripción de prueba?'))void action({action:'booking',id:b.id,status:'cancelled'})}}>Cancelar inscripción</button>}</div>{['waitlist','pending','confirmed'].includes(b.status)&&options.length>0&&<div className={styles.offer}><Field label="Proponer otra fecha"><select value={offerTarget[b.id]||''} onChange={ev=>setOfferTarget(v=>({...v,[b.id]:ev.target.value}))}><option value="">Seleccionar fecha</option>{options.map(x=><option key={x.id} value={x.id}>{dateLabel(x.date)} · {x.time} · {available(s,x)} plazas</option>)}</select></Field><button className={styles.secondary} disabled={busy||!offerTarget[b.id]} onClick={()=>action({action:'offer',id:b.id,target:offerTarget[b.id]})}>Guardar propuesta</button></div>}{b.offer&&<p className={styles.callout}>Cambio propuesto: {dateLabel(sessionBy(b.offer).date)}. <Link href={previewPath+'?offer='+b.id}>Probar aceptación ↗</Link></p>}<div className={styles.actions}>{b.status==='pending'&&<button className={styles.share} onClick={()=>textFor(b,'pay')}>Mensaje pago</button>}{b.status==='confirmed'&&<><button className={styles.share} onClick={()=>textFor(b,'confirm')}>Confirmación</button><button className={styles.share} onClick={()=>textFor(b,'remind')}>Recordatorio</button></>}{b.offer&&<button className={styles.share} onClick={()=>textFor(b,'offer')}>Mensaje cambio</button>}{b.status==='attended'&&<><button className={styles.share} onClick={()=>textFor(b,'recipe')}>Recetario</button>{b.token&&c.status==='finished'&&<><button className={styles.share} onClick={()=>textFor(b,'review')}>Solicitar opinión</button><Link className={styles.secondary} href={previewPath+'?review='+b.token}>Probar valoración ↗</Link></>}</>}</div></details></article>})}</div>{!s.bookings.length&&<p className={styles.empty}>Aún no hay inscripciones de prueba. Entra en la vista cliente para crear una.</p>}<Link className={styles.share} href={previewPath}>Simular inscripción ↗</Link></section>}
 {tab==='Correos'&&<Mailbox s={s}/>}
 {tab==='WhatsApp'&&<Broadcast s={s} action={action} busy={busy}/>}
 {tab==='Opiniones'&&<section><div className={styles.sectionHead}><h2>Opiniones y calidad</h2><span className={styles.tag}>{s.reviews.length} valoraciones</span></div>{s.reviews.length>0&&<div className={styles.kpis}>{['General','Explicaciones','Elaboraciones','Ambiente','Calidad-precio'].map((x,i)=><div key={x}><small>{x}</small><strong>{(s.reviews.reduce((n,r)=>n+r.scores[i],0)/s.reviews.length).toFixed(1)} / 5</strong></div>)}</div>}<div className={styles.adminGrid}>{s.reviews.map(r=><article className={styles.panel} key={r.id}><p className={styles.stars}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</p><h3>{r.name} · {expBy(r.experienceId).title}</h3><p>{r.comment||'Sin comentario público'}</p><p><b>Sugerencia privada:</b> {r.suggestion||'—'}</p><p><b>Interés futuro:</b> {r.interest||'—'}</p><span className={styles.tag}>{r.public?'Visible con consentimiento':'Privada'}</span>{r.public&&<button className={styles.secondary} disabled={busy} onClick={()=>action({action:'reviewVisibility',id:r.id,visible:false})}>Ocultar publicación</button>}</article>)}</div>{!s.reviews.length&&<p className={styles.empty}>Marca asistencia, finaliza una convocatoria y prueba el enlace único de valoración. No hay opiniones inventadas.</p>}</section>}
 {tab==='Galería'&&<section><h2>Galería de experiencias</h2><p className={styles.muted}>Fotos de inspiración o archivo de cocina, no participantes reales. Utiliza únicamente fotografías autorizadas. Puedes subir fotografías propias de prueba desde el móvil. No subas imágenes de asistentes sin autorización.</p><div className={styles.adminGrid}>{s.gallery.map(g=><article key={g.id} className={styles.panel}><Photo src={g.image} alt={g.caption} cls={styles.galleryAdmin}/><h3>{g.caption}</h3><button className={styles.secondary} disabled={busy} onClick={()=>action({action:'removeGallery',id:g.id})}>Quitar de la galería</button></article>)}</div><form className={styles.panel} onSubmit={async e=>{e.preventDefault();if(await action({action:'gallery',image:galleryImage,caption:galleryCaption}))setGalleryCaption('')}}><Field label="Fotografía"><select value={galleryImage} onChange={e=>setGalleryImage(e.target.value)}>{[...new Set([...photos,galleryImage])].map(p=><option key={p}>{p}</option>)}</select></Field><UploadPhoto onChange={setGalleryImage}/><Photo src={galleryImage} alt="Vista previa" cls={styles.galleryAdmin}/><Field label="Ruta de imagen (opcional)"><input value={galleryImage} onChange={e=>setGalleryImage(e.target.value)}/></Field><Field label="Pie de foto"><input required maxLength={100} value={galleryCaption} onChange={e=>setGalleryCaption(e.target.value)}/></Field><button className={styles.primary} disabled={busy}>Añadir fotografía</button></form></section>}
 {tab==='Rentabilidad'&&<section><h2>Rentabilidad por convocatoria</h2><p className={styles.muted}>Simulación de ingresos brutos menos costes estimados. No es un cálculo fiscal ni un resultado contable.</p><div className={styles.adminGrid}>{s.sessions.map(c=>{const paid=s.bookings.filter(b=>b.sessionId===c.id&&['confirmed','attended','absent'].includes(b.status)),n=paid.reduce((a,b)=>a+b.people,0),income=paid.reduce((a,b)=>a+bookingTotal(b),0),cost=c.fixedCost+n*c.costPerPerson;return <article key={c.id} className={styles.panel}><h3>{expBy(c.experienceId).title}</h3><p>{dateLabel(c.date)} · {c.time}</p><div className={styles.finance}><div><small>Ingresos confirmados</small><b>{money(income)}</b></div><div><small>Coste estimado</small><b>{money(cost)}</b></div><div><small>Resultado estimado</small><b>{money(income-cost)}</b></div><div><small>Aforo completo{family(c)?' (parejas + 1 niño si impar)':''}</small><b>{money((family(c)?quote(c,Math.floor(c.capacity/2),c.capacity%2):c.capacity*c.price)-c.capacity*c.costPerPerson-c.fixedCost)}</b></div></div><p>{n} / {c.capacity} plazas pagadas de prueba · {family(c)?'Umbral variable según composición familiar':'Umbral '+(c.price>c.costPerPerson?Math.ceil(c.fixedCost/(c.price-c.costPerPerson)):'No alcanzable')+' asistentes'}</p><button className={styles.secondary} onClick={()=>setEditSession({...c})}>Editar costes</button></article>})}</div></section>}
 <details className={styles.extras}><summary>Opciones de la demo</summary>
 <div className={styles.adminFoot}><button className={styles.secondary} disabled={busy} onClick={()=>{if(confirm('¿Restablecer exclusivamente todos los datos de esta demo?'))void action({action:'reset',confirm:'RESTABLECER DEMO'})}}>Restablecer demo</button><span>Referidos: registro de origen de prueba. Puntos y descuentos no activos.</span></div>
 </details>
 {review&&<div className={styles.overlay}><section className={styles.modal+' '+styles.modalBody} role="dialog" aria-modal="true" aria-label="Revisar antes de abrir">
 <h2>¿Abrir inscripciones reales?</h2>
 <Photo src={expBy(review.experienceId).image} alt="" cls={styles.galleryAdmin}/>
 <h3>{expBy(review.experienceId).title}</h3>
 <b>{dateLabel(review.date)} de {review.date.slice(0,4)} · {review.time} h · {review.capacity} plazas</b>
 <p>{money(review.price)} {tariff(review)} {family(review)&&' · Niño extra '+money(review.familyExtra||0)}</p>
 <p>{expBy(review.experienceId).description}</p>
 <p>{expBy(review.experienceId).menu.join(' · ')}</p>
 <p className={styles.callout}>Cualquier persona con el enlace podrá solicitar plaza. Se crea una lista vacía, sin cobros ni envíos automáticos. La ficha y la tarifa quedan fijadas. Podrás ajustar el aforo y pausar el formulario en la lista real.</p>
 {reason&&<p role="alert">{reason}</p>}
 <button disabled={opening||busy} className={styles.primary} onClick={()=>openReal(review)}>{opening?'Abriendo…':'Confirmar y obtener enlace'}</button>
 <button disabled={opening} className={styles.secondary} onClick={()=>setReview(null)}>Volver sin abrir</button>
 </section></div>}
 {editExp&&<div className={styles.overlay}><form className={styles.modal+' '+styles.modalBody} onSubmit={saveExp}><button type="button" className={styles.close} onClick={()=>setEditExp(null)}>×</button><h2>{editExp.id?'Editar':'Crear'} taller</h2><Field label="Título"><input required value={editExp.title} onChange={e=>setEditExp({...editExp,title:e.target.value})}/></Field><Field label="Temática"><input required value={editExp.theme} onChange={e=>setEditExp({...editExp,theme:e.target.value})}/></Field><Field label="Subtítulo"><input value={editExp.subtitle} onChange={e=>setEditExp({...editExp,subtitle:e.target.value})}/></Field><Field label="Descripción"><textarea required rows={4} value={editExp.description} onChange={e=>setEditExp({...editExp,description:e.target.value})}/></Field><Field label="Elaboraciones (una por línea)"><textarea required rows={5} value={editExp.menu.join('\n')} onChange={e=>setEditExp({...editExp,menu:e.target.value.split('\n')})}/></Field><Field label="Foto de portada"><select value={editExp.image} onChange={e=>setEditExp({...editExp,image:e.target.value})}>{[...new Set([...photos,editExp.image])].map(p=><option key={p}>{p}</option>)}</select></Field><UploadPhoto onChange={url=>setEditExp(old=>old?{...old,image:url}:old)}/><details className={styles.extras}><summary>Ruta de imagen avanzada</summary><Field label="Ruta de imagen"><input value={editExp.image} onChange={e=>setEditExp({...editExp,image:e.target.value})}/></Field></details><Photo src={editExp.image} alt="Vista previa" cls={styles.galleryAdmin}/><Field label="Duración en minutos"><input type="number" min={30} max={360} required value={editExp.duration} onChange={e=>setEditExp({...editExp,duration:Number(e.target.value)})}/></Field><Field label="Enlace HTTPS del recetario (opcional)"><input value={editExp.recipeUrl} onChange={e=>setEditExp({...editExp,recipeUrl:e.target.value})}/></Field><label className={styles.check}><input type="checkbox" checked={editExp.active} onChange={e=>setEditExp({...editExp,active:e.target.checked})}/> Visible en vista privada</label><button className={styles.primary} disabled={busy}>Guardar taller</button></form></div>}
 {editSession&&<div className={styles.overlay}><form className={styles.modal+' '+styles.modalBody} onInvalid={ev=>(ev.target as HTMLElement).closest('details')?.setAttribute('open','')} onSubmit={saveSession}><button type="button" className={styles.close} onClick={()=>setEditSession(null)}>×</button><h2>{editSession.id?'Editar':'Crear'} fecha</h2><Field label="Taller"><select required value={editSession.experienceId} onChange={e=>setEditSession({...editSession,experienceId:e.target.value})}>{s.experiences.map(e=><option key={e.id} value={e.id}>{e.title}</option>)}</select></Field><Field label="Fecha"><input type="date" required value={editSession.date} onChange={e=>setEditSession({...editSession,date:e.target.value})}/></Field><Field label="Hora"><input type="time" required value={editSession.time} onChange={e=>setEditSession({...editSession,time:e.target.value})}/></Field><Field label="Máximo de participantes (incluidos niños)"><input type="number" min={1} max={80} required value={editSession.capacity} onChange={e=>setEditSession({...editSession,capacity:Number(e.target.value)})}/></Field><label className={styles.check}><input type="checkbox" checked={family(editSession)} onChange={e=>setEditSession({...editSession,familyExtra:e.target.checked?2500:undefined})}/> Tarifa familiar (1 adulto + 1 niño)</label><Field label={family(editSession)?'Precio adulto + niño (€)':'Precio por asistente (€)'}><input type="number" min={1} step=".01" required defaultValue={formatPrice(editSession.price)} onChange={e=>setEditSession({...editSession,price:euros(e.target.value)})}/></Field>{family(editSession)&&<Field label="Precio por niño adicional (€)"><input type="number" min={0} step=".01" required defaultValue={formatPrice(editSession.familyExtra||0)} onChange={e=>setEditSession({...editSession,familyExtra:euros(e.target.value)})}/></Field>}<details className={styles.extras}><summary>Costes para calcular rentabilidad</summary><Field label="Coste variable por asistente (€)"><input type="number" min={0} step=".01" defaultValue={formatPrice(editSession.costPerPerson)} onChange={e=>setEditSession({...editSession,costPerPerson:euros(e.target.value)})}/></Field><Field label="Costes fijos (€)"><input type="number" min={0} step=".01" defaultValue={formatPrice(editSession.fixedCost)} onChange={e=>setEditSession({...editSession,fixedCost:euros(e.target.value)})}/></Field></details><Field label="Estado"><select value={editSession.status} onChange={e=>setEditSession({...editSession,status:e.target.value as Session['status']})}><option value="draft">Borrador</option><option value="open">Abierta (solo demo)</option><option value="finished">Finalizada</option><option value="cancelled">Cancelada</option></select></Field><button className={styles.primary} disabled={busy}>Guardar fecha</button></form></div>}
 {message&&<div className={styles.overlay}><section className={styles.modal+' '+styles.modalBody}><button className={styles.close} onClick={()=>setMessage('')}>×</button><h2>Mensaje WhatsApp de prueba</h2><p>El mensaje no se envía. Puedes copiarlo para revisar su contenido.</p><textarea className={styles.message} rows={7} value={message} onChange={e=>setMessage(e.target.value)}/><button className={styles.primary} onClick={async()=>{try{await copy(message);setNotice('Mensaje copiado. No se ha enviado.');setMessage('')}catch{setNotice('Selecciona el texto y cópialo manualmente.')}}}>Copiar mensaje</button></section></div>}
 </main>
}
