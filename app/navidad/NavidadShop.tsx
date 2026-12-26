'use client'
import {useEffect,useMemo,useRef,useState} from 'react'
import {categories,dateLabel,money,type Catalog,type Product,type AdminData} from '@/lib/navidadTypes'
import {estimateMenu,isWeight,quantityText,rangeText} from '@/lib/navidadEstimate'
import {getWhatsAppUrl,siteConfig} from '@/lib/siteConfig'
import PataNavidad from './PataNavidad'
import Link from 'next/link'
import styles from './NavidadShop.module.css'
import {canaryDate,isNavidadCampaignOpen,isNavidadMenuOpen,isNavidadPickupAllowed,NAVIDAD_MENU_CUTOFF,NAVIDAD_LAST_DAY} from '@/lib/navidadSeason'
const photos:Record<string,string>={
 '64c4bbc0-68e8-4d46-8c2e-443aed3f689c':'/images/navidad/carrilleras.webp', // Carrilleras de cerdo
 '1cc03ea0-32fd-4cee-acc6-77db2c12d5e4':'/images/navidad/vena.webp', // Vena asada (ración)
 'a5fa3fe9-38c9-4a16-a862-84bc76ad8ca0':'/images/navidad/solomillo.webp', // Solomillo de cerdo
 '464c4547-ea02-4db2-9ae0-af7d01e24362':'/images/navidad/costillas.webp', // Costillas con barbacoa y miel
 '7ab8ba8a-25d8-43e7-8e39-bfa0a703f3d0':'/images/navidad/codillo.webp', // Codillo de cerdo
 '1d8110d5-7211-4291-9597-923bd3317107':'/images/navidad/bacalao.webp', // Bacalao con AOVE y ajo
}
const primary='rounded-2xl bg-primary-600 px-4 py-3.5 font-bold text-white hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed'
const empty:Catalog={enabled:false,days:[],products:[],slots:[]}
const fullDate=(d:string)=>new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))
const formatKg=(n:number)=>n.toLocaleString('es-ES',{maximumFractionDigits:2})+' kg'
const pickupTimes=['13:00','13:30','14:00','14:30','15:00','15:30','16:00']
const publicMediaUrl=(value:string)=>value.startsWith('/')?'https://arimarfoodlab.es'+value:value
const mediaAction='inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#d6bc8d] bg-[#fff5df] px-3 py-2 text-sm font-bold text-primary-800 hover:bg-[#fae8c1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600'
export default function NavidadShop({initialCatalog=null,initialPreview=false}:{initialCatalog?:Catalog|null;initialPreview?:boolean}){
 const [preview,setPreview]=useState(initialPreview),[catalog,setCatalog]=useState<Catalog>(initialCatalog??empty),[loading,setLoading]=useState(!initialCatalog),[error,setError]=useState(''),[date,setDate]=useState(''),[pickupTime,setPickupTime]=useState(''),[other,setOther]=useState(false),[category,setCategory]=useState('todos'),[cart,setCart]=useState<Record<string,number>>({}),[diners,setDiners]=useState(''),[notes,setNotes]=useState('')
 const [clock,setClock]=useState(()=>Date.now())
 const [currentDate,setCurrentDate]=useState(canaryDate),[summaryVisible,setSummaryVisible]=useState(false)
 const [pataQty,setPataQty]=useState(0),[pataOK,setPataOK]=useState(false)
 const pataCost=pataQty*9000
 const [pataDay,setPataDay]=useState<string|null>(null)
 const [photo,setPhoto]=useState<{name:string;url:string}|null>(null)
 const photoDialog=useRef<HTMLDialogElement>(null)
 const openPhoto=(p:Product)=>{setPhoto({name:p.name,url:p.image});photoDialog.current?.showModal()}
 useEffect(()=>{if(!photo)return;const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous}},[photo])
 useEffect(()=>{const update=()=>{setCurrentDate(canaryDate());setClock(Date.now())};update();const left=NAVIDAD_MENU_CUTOFF-Date.now();const deadline=left>0&&left<2147483647?window.setTimeout(update,left+1):undefined;const timer=window.setInterval(update,30000);window.addEventListener('focus',update);return()=>{window.clearInterval(timer);window.clearTimeout(deadline);window.removeEventListener('focus',update)}},[])
 const seasonOpen=isNavidadCampaignOpen(currentDate)
 const earliestPickup=currentDate
 const canChooseOther=seasonOpen&&isNavidadMenuOpen(clock)
 const summaryRef=useRef<HTMLDivElement>(null),catalogueRef=useRef<HTMLElement>(null),checkoutRef=useRef<HTMLDivElement>(null),dateRef=useRef<HTMLElement>(null),pickupTimeRef=useRef<HTMLSelectElement>(null)
 useEffect(()=>{const el=summaryRef.current;if(!el||typeof IntersectionObserver==='undefined'){setSummaryVisible(false);return}const observer=new IntersectionObserver(([entry])=>setSummaryVisible(entry.isIntersecting),{rootMargin:'-80px 0px -75px 0px'});observer.observe(el);return()=>observer.disconnect()},[catalog.enabled,seasonOpen,preview,loading])
 useEffect(()=>{
  let alive=true
  const p=initialPreview||new URLSearchParams(location.search).get('vista')==='previa'
  if(p){
   fetch('/api/navidad/admin',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Inicia sesión en administración para ver la carta.');return r.json() as Promise<AdminData>}).then(d=>{if(!alive)return;setPreview(true);setCatalog({enabled:true,days:d.days.filter(x=>x.quote_visible),products:d.products.filter(x=>x.visible&&x.price_cents!==null),slots:[]});setLoading(false)}).catch(e=>{if(alive){setError(e.message);setLoading(false)}})
  }else if(!initialCatalog){
   fetch('/api/navidad',{cache:'no-store'}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);return d as Catalog}).then(d=>{if(alive){setCatalog(d);setLoading(false)}}).catch(()=>{if(alive){setError('No hemos podido cargar la carta. Vuelve a intentarlo.');setLoading(false)}})
  }
  return()=>{alive=false}
 },[initialCatalog,initialPreview])
 const selected=useMemo(()=>categories.flatMap(c=>catalog.products.filter(p=>p.category===c.id&&p.booking_kind!=='pata'&&cart[p.id]>0&&p.price_cents!==null).map(product=>({product,quantity:cart[product.id]}))),[catalog.products,cart])
 const total=selected.reduce((sum,{product,quantity})=>sum+Math.round(quantity*(product.price_cents||0)),0)
 const estimate=useMemo(()=>estimateMenu(selected),[selected])
 const actual=Number(diners),actualCount=Number.isInteger(actual)&&actual>=1&&actual<=1000?actual:0
 const costRange=actualCount?money(Math.round(total/actualCount)):estimate.base.min>0?estimate.base.min===estimate.base.max?money(Math.round(total/estimate.base.min)):money(Math.round(total/estimate.base.max))+' – '+money(Math.round(total/estimate.base.min)):null
 const products=catalog.products.filter(p=>category==='todos'||p.category===category).map(p=>p.image||!photos[p.id]?p:{...p,image:photos[p.id]})
 const selectedDay=catalog.days.find(d=>d.date===date)
 const validDate=(other||!!selectedDay)&&isNavidadPickupAllowed(date,currentDate,clock,other?undefined:selectedDay?.cutoff)
 const ready=(!pataQty||pataOK)&&validDate&&pickupTimes.includes(pickupTime)&&selected.length>0
 function quantity(p:Product,delta:number){if(p.booking_kind==='pata')return;const step=isWeight(p)?0.5:1;setCart(old=>({...old,[p.id]:Math.max(0,Math.min(100,(old[p.id]||0)+delta*step))}))}
 function chooseDate(next:string){const day=catalog.days.find(d=>d.date===next);if(day&&isNavidadPickupAllowed(next,currentDate,Date.now(),day.cutoff)){setPataQty(0);setPataDay(null);setOther(false);setDate(next)}}
 function chooseOther(){if(canChooseOther){setPataQty(0);setPataDay(null);setOther(true);setDate('')}}
 function message(forSharing=false){
  const lines=forSharing?['Nuestro menú de Navidad · AriMar FoodLab','100% sin gluten','',date?'Fecha prevista: '+fullDate(date)+(other?' (a consultar)':''):'Fecha por decidir','']:['Hola AriMar, me gustaría solicitar este menú de Navidad.', '', 'Fecha de recogida: '+fullDate(date)+(other?' (otras fechas, a consultar)':''),'']
  lines.splice(lines.length-1,0,pickupTime?'Hora de recogida solicitada: '+pickupTime+' h':'Hora por decidir')
  for(const c of categories){const group=selected.filter(x=>x.product.category===c.id);if(!group.length)continue;lines.push(c.name.toUpperCase());for(const {product:p,quantity:q} of group){lines.push('• '+(isWeight(p)?formatKg(q)+' de '+p.name:q+' × '+p.name+' ('+p.unit+')')+' — '+money(Math.round(q*(p.price_cents||0))))}lines.push('')}
  if(pataQty)lines.push(pataQty+' × Pata asada · '+money(pataCost)+' (100 %, sujeta a confirmación de cupo)')
  lines.push('TOTAL: '+money(total+pataCost)+' (IGIC incluido)')
  lines.push('Anticipo menú navideño (50 %): '+money(Math.ceil(total/2)),'A pagar al confirmar: '+money(Math.ceil(total/2)+pataCost),'Pendiente en recogida: '+money(Math.floor(total/2)))
  if(actualCount)lines.push('Comensales indicados: '+actualCount)
  if(estimate.base.max>0)lines.push('Comensales orientativos: '+rangeText(estimate.base))
  if(costRange)lines.push((actualCount?'Coste por persona: ':'Coste orientativo por persona: ')+costRange)
  if(estimate.note)lines.push(estimate.note)
  if(!forSharing&&notes.trim())lines.push('Observaciones: '+notes.trim())
  if(forSharing){
   const videos=selected.filter(({product})=>product.video.trim())
   if(videos.length){lines.push('', 'CÓMO PREPARAR Y SERVIR');for(const {product:p} of videos)lines.push(p.name+': '+publicMediaUrl(p.video))}
   lines.push('', 'Propuesta de menú pendiente de confirmar disponibilidad con AriMar.')
  }
  else lines.push('', 'Quedo pendiente de vuestra confirmación de disponibilidad y del enlace de pago. ¡Gracias!')
  return lines.join('\n')
 }
 const whatsapp=ready&&!preview?getWhatsAppUrl(message()):undefined
 const shareText=seasonOpen&&selected.length>0&&!preview?message(true):undefined
 const shareUrl=shareText?'https://wa.me/?'+new URLSearchParams({text:shareText}).toString():undefined
 const scrollMode=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto' as const:'smooth' as const
 const summary=()=>summaryRef.current?.scrollIntoView({behavior:scrollMode(),block:'start'})
 const goToCatalogue=()=>catalogueRef.current?.scrollIntoView({behavior:scrollMode(),block:'start'})
 const goToCheckout=()=>checkoutRef.current?.scrollIntoView({behavior:scrollMode(),block:'start'})
 const chooseDateScroll=()=>dateRef.current?.scrollIntoView({behavior:scrollMode(),block:'start'})
 return <div className={styles.page+' min-h-screen pt-16 md:pt-20 text-slate-800'}>
  <section className={styles.hero+' relative overflow-hidden bg-[#123b3d] text-white px-5 sm:px-8 py-8 md:py-12'}>
   <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#397879,_transparent_60%)] opacity-70"/>
   <div className="relative z-10 mx-auto max-w-6xl grid md:grid-cols-[1.4fr_1fr] gap-6 items-center">
    <div className="min-w-0 text-center"><p className="text-xs sm:text-sm font-bold uppercase tracking-[.22em] text-[#edc487]">AriMar · Navidad a tu gusto</p>
     <h1 className="costa-navidad mx-auto mt-3 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.08] text-balance">Menús de Navidad 2026 <span className="text-[#f4d6a5]">sin gluten</span> <span className="block text-2xl sm:text-3xl mt-2">en Gran Canaria</span></h1>
     <p className="mx-auto mt-3 max-w-xl text-base sm:text-lg leading-relaxed text-white/90">Disfruta de nuestra comida navideña para llevar en Nochebuena, Navidad, Nochevieja, Año Nuevo y Reyes. Elige tus platos, calcula el precio y consulta disponibilidad por WhatsApp. Recogida en Playa de Arinaga.</p>
     <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs sm:text-sm"><span className="rounded-full bg-white/10 border border-white/30 px-3 py-1.5">100% sin gluten</span><span className="rounded-full bg-white/10 border border-white/30 px-3 py-1.5">Playa de Arinaga</span><span className="rounded-full bg-white/10 border border-white/30 px-3 py-1.5">Sin menú obligatorio</span></div>
    </div>
    <div className="hidden md:block relative rounded-[2rem] overflow-hidden border border-white/20 shadow-xl h-48"><img src="/images/arimar-20261023-costillas-asadas.webp" alt="Costillas asadas de AriMar" className="w-full h-full object-cover"/><div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12 text-sm font-semibold">Todo el sabor de AriMar, en tu mesa.</div></div>
   </div>
  </section>
  <div className="mx-auto max-w-6xl px-3 sm:px-6">
   {preview&&<div className="mt-5 rounded-xl border border-amber-300 bg-amber-100 p-4 text-amber-900 font-bold">VISTA PREVIA PRIVADA · Carta real. No abre WhatsApp ni guarda pedidos. <Link className="underline" href="/admin/navidad">Volver a administración</Link></div>}
   {error&&<div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">{error} <button type="button" className="underline font-bold" onClick={()=>location.reload()}>Actualizar</button></div>}
   {!seasonOpen&&!preview?<section className="my-8 bg-white border border-[#d3b781] rounded-3xl p-8 text-center"><h2 className="text-2xl font-black">La campaña de Navidad 2026 ha finalizado</h2><p className="mt-3 text-slate-600">Gracias por compartir estas fiestas con AriMar. Descubre nuestra carta habitual de comida 100% sin gluten para llevar.</p><Link className={primary+' inline-block mt-5'} href="/carta">Ver la carta de AriMar</Link></section>:loading?<div className="my-8 bg-white p-8 text-center rounded-3xl">Cargando la carta…</div>:!catalog.enabled?(<section className="my-8 bg-white border border-slate-200 rounded-3xl p-8 text-center"><h2 className="text-2xl font-black">Estamos preparando nuestra carta de Navidad</h2><p className="mt-3 text-slate-600">Consulta disponibilidad directamente con AriMar.</p><a className={primary+' inline-block mt-5'} href={getWhatsAppUrl('Hola AriMar, quisiera información sobre los encargos de Navidad.')}>Consultar Navidad por WhatsApp</a></section>):<>
    <section ref={dateRef} className={styles.datePanel+' my-5 rounded-3xl border p-4 sm:p-6 scroll-mt-24'}>
     <h2 className="text-xl font-black"><span className={styles.step+' mr-2 inline-flex items-center justify-center rounded-full w-8 h-8'}>1</span> Elige la fecha de recogida</h2>
     <p className="mt-2 text-sm text-slate-500">Selecciona la fecha de recogida. Te confirmaremos disponibilidad.</p>
     <div className="mt-3 rounded-xl border border-[#e1cba5] bg-[#fff3db] px-4 py-3 text-sm text-[#674423] font-bold">{canChooseOther?'Puedes solicitar tu menú hasta el lunes 28 de diciembre a las 16:00 h (hora de Canarias). Elige una fecha de recogida disponible.':'El plazo para solicitar menús por la web terminó el 28 de diciembre a las 16:00 h (hora de Canarias).'}{!canChooseOther&&<p className="mt-1 font-normal">Si necesitas un encargo fuera de plazo, consulta directamente con AriMar. Administración puede seguir registrando pedidos internos.</p>}</div>
     <div className={styles.dateGrid+' mt-4 grid gap-2'}>{catalog.days.map(d=><button key={d.date} type="button" onClick={()=>chooseDate(d.date)} aria-pressed={!other&&date===d.date} disabled={!isNavidadPickupAllowed(d.date,currentDate,clock,d.cutoff)} className={'min-h-12 rounded-xl border px-3 py-3 font-semibold capitalize text-sm sm:text-base '+(!other&&date===d.date?'border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500':'border-slate-200 bg-white hover:border-primary-300')}>{dateLabel(d.date)}{!isNavidadPickupAllowed(d.date,currentDate,clock,d.cutoff)&&<small className="block normal-case font-normal">Plazo cerrado</small>}</button>)}<button type="button" aria-pressed={other} onClick={chooseOther} disabled={!canChooseOther} className={'min-h-12 rounded-xl border px-3 py-3 font-bold text-sm '+(other?'border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500':'border-slate-200 text-primary-700 hover:border-primary-300')}>Otras fechas (consultar)</button></div>
     {other&&<div className="mt-3 rounded-xl bg-primary-50 p-3 sm:max-w-sm"><label className="block text-sm font-bold text-primary-800" htmlFor="other-date">Selecciona otra fecha en el calendario</label><input id="other-date" type="date" min={earliestPickup} max={NAVIDAD_LAST_DAY} value={date} onChange={e=>{setPataQty(0);setPataDay(null);setDate(e.target.value)}} className="mt-2 w-full min-h-12 rounded-xl border border-primary-300 bg-white p-3 text-slate-900 focus:ring-2 focus:ring-primary-400"/><p className="mt-2 text-xs text-primary-800">Se enviará como fecha a consultar.</p></div>}
    </section>
    <div className={styles.layout}>
     <section ref={catalogueRef} className={styles.catalogue}>
      <h2 className="text-2xl font-black"><span className={styles.step+' mr-2 inline-flex items-center justify-center rounded-full w-8 h-8 text-lg'}>2</span> Confecciona tu menú de Navidad</h2>
      <p className="mt-2 text-slate-600 text-sm">Añade solo lo que necesites. Puedes elegir cualquier combinación.</p>
      <div className={styles.categoryNav} aria-label="Categorías">{[{id:'todos',name:'Todo'},...categories].map(c=><button key={c.id} data-category={c.id} aria-pressed={category===c.id} onClick={()=>setCategory(c.id)} className={styles.categoryButton}><span className={styles.navDot} aria-hidden="true">✦</span><span>{c.name}</span></button>)}</div>
      {!products.length?<p className="rounded-2xl border bg-white p-6 text-slate-600">No hay elaboraciones en esta categoría.</p>:<div className="space-y-5">{categories.filter(c=>products.some(p=>p.category===c.id)).map(c=><div key={c.id} data-category={c.id} className={styles.categoryPanel}><header className={styles.categoryHeader}><h3>{c.name}</h3><p>{c.desc}</p></header><div className={styles.productGrid}>{products.filter(p=>p.category===c.id).map(p=><article key={p.id} data-selected={cart[p.id]>0} className={styles.productCard+' flex flex-col overflow-hidden rounded-xl'}>
       {p.image&&<button type="button" className="group relative block w-full overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#d6bc8d]" aria-label={'Ampliar foto de '+p.name} onClick={()=>openPhoto(p)}><img loading="lazy" src={p.image} alt={p.name} className="w-full aspect-[16/10] object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105"/><span className="absolute bottom-2 right-2 rounded-lg bg-slate-950/75 px-2.5 py-1.5 text-xs font-bold text-white">Ampliar foto ↗</span></button>}
       {p.image&&p.image===photos[p.id]&&<p className="px-3 pt-2 text-xs text-slate-600">Imagen orientativa de presentación</p>}
       <div className="p-3.5 sm:p-4 flex flex-1 flex-col"><div className="flex items-start justify-between gap-2"><h4 className="text-base sm:text-lg font-black leading-snug">{p.name}</h4><span className="text-base sm:text-lg whitespace-nowrap font-black text-primary-700">{money(p.price_cents||0)}{isWeight(p)&&<small>/kg</small>}</span></div><p className="text-sm font-semibold text-slate-600 mt-1">{p.unit}{p.servings?' · '+p.servings:''}</p>{p.description&&<p className="mt-1 text-sm text-slate-600">{p.description}</p>}{p.booking_kind==='pata'&&<p className="mt-1 text-xs text-slate-500">Peso con hueso incluido.</p>}
        {p.allergens&&<details className="mt-2 text-xs text-slate-500"><summary className="cursor-pointer">Alérgenos e información</summary><p className="mt-1">{p.allergens}</p></details>}
        {(p.image||p.video)&&<div className="mt-3 flex flex-wrap gap-2">{p.image&&<button type="button" className={mediaAction} onClick={()=>openPhoto(p)}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 shrink-0"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>Ver fotografía</button>}{p.video&&<a className={mediaAction} href={publicMediaUrl(p.video)} target="_blank" rel="noopener noreferrer" aria-label={'Cómo preparar y servir '+p.name+' (abre otra pestaña)'}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 shrink-0"><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></svg>Cómo preparar y servir</a>}</div>}
        {p.booking_kind==='pata'?<PataNavidad day={pataDay??date} change={v=>{setPataQty(0);setPataDay(v)}} combo={validDate?{date,qty:pataQty,select:setPataQty,check:setPataOK}:undefined}/>:<div className="mt-auto pt-3 flex items-center justify-between gap-3"><span className="text-xs text-slate-500">{cart[p.id]>0?money(Math.round(cart[p.id]*(p.price_cents||0))):isWeight(p)?'Desde 0,5 kg':''}</span>{cart[p.id]>0?<div className="inline-flex items-center bg-primary-50 rounded-xl"><button type="button" className="w-12 h-12 text-xl font-black" aria-label={'Quitar '+p.name} onClick={()=>quantity(p,-1)}>−</button><span className="min-w-[30px] px-1 text-center font-black">{isWeight(p)?formatKg(cart[p.id]):cart[p.id]}</span><button type="button" aria-label={'Añadir '+p.name} disabled={cart[p.id]>=100} className="w-12 h-12 text-xl font-black disabled:opacity-30" onClick={()=>quantity(p,1)}>+</button></div>:<button aria-label={'Añadir '+p.name} className="rounded-xl bg-primary-600 px-4 py-2.5 min-h-11 font-bold text-white" onClick={()=>quantity(p,1)}>+ {isWeight(p)?'0,5 kg':'Añadir'}</button>}</div>}
       </div>
      </article>)}</div></div>)}</div>}
      <p className="mt-6 text-sm text-slate-600">Platos envasados al vacío según el producto, con indicaciones para regenerar y servir en casa. Consulta alérgenos y condiciones de recogida con AriMar antes de confirmar.</p>
     </section>
     <aside ref={summaryRef} className={styles.summary+' self-start rounded-3xl border p-4 sm:p-5 min-w-0'}>
      <div className={styles.summaryHeader}><h2 className="text-xl font-black">3 · Tu menú de Navidad <span className="ml-1 text-sm">{selected.length} elaboraciones</span></h2></div>
      <button type="button" className={styles.backToCatalogue} onClick={goToCatalogue}>← Seguir eligiendo platos</button>
      {selected.length>0&&<button type="button" className={styles.checkoutJump} onClick={goToCheckout}><span>Recogida y envío ↓</span><strong className="whitespace-nowrap">{money(total+pataCost)}</strong></button>}
      {selected.length===0?<p className="my-5 text-sm text-slate-500">Añade los platos que te apetezcan. Aquí verás tu resumen y el importe final.</p>:<ul className="my-3 divide-y">{selected.map(({product:p,quantity:q})=><li key={p.id} className="py-2.5 flex items-center gap-2"><div className="flex-1 min-w-0"><p className="font-semibold text-sm break-words">{quantityText(p,q)} {p.name}</p><p className="text-xs text-slate-500">{p.unit} · {money(p.price_cents||0)}{isWeight(p)?'/kg':''}</p><button className="inline-flex min-h-11 items-center text-xs underline text-slate-600" onClick={()=>setCart(old=>({...old,[p.id]:0}))}>Eliminar</button></div><strong className="whitespace-nowrap">{money(Math.round(q*(p.price_cents||0)))}</strong></li>)}</ul>}
      {pataQty>0&&<div className="my-2 rounded-xl border p-3"><strong>{pataQty} × Pata asada · {money(pataCost)}</strong><button type="button" className="ml-2 min-h-11 underline" onClick={()=>setPataQty(0)}>Quitar pata</button>{!pataOK&&<p role="alert">Revisa la disponibilidad de la pata o retírala antes de enviar.</p>}</div>}
      <div className={styles.total+' flex justify-between gap-2 text-lg font-black'}><span>Total (IGIC incl.)</span><span className="text-primary-700 whitespace-nowrap">{money(total+pataCost)}</span></div>
      {selected.length>0&&<div className={styles.estimate+' mt-3 rounded-2xl p-3.5 space-y-3'}>
       <div><p className="text-xs uppercase tracking-wide text-primary-700 font-bold">Comensales orientativos</p>
        <p className="text-2xl font-black text-primary-800 mt-1">{estimate.base.max>0?rangeText(estimate.base)+' '+(estimate.base.max===1?'persona':'personas'):'Sin estimación'}</p>
        <p className="text-xs text-slate-600">{estimate.base.max>0?'Según los platos principales y asados. '+estimate.note:'Añade un principal o un asado para estimar las raciones.'} Los entrantes, patés, ensaladas, guarniciones, salsas y postres solo suman al precio.</p>
       </div>
       {estimate.hasPata&&<p className="text-xs text-slate-500">Raciones de pata entera orientativas; confirmar rendimiento real con AriMar.</p>}
       <label className="block text-sm font-bold text-primary-800">¿Cuántas personas sois? <span className="font-normal">(opcional)</span><input type="number" min={1} max={1000} step={1} inputMode="numeric" placeholder={estimate.base.max>0?rangeText(estimate.base):'Comensales'} value={diners} onChange={e=>setDiners(e.target.value)} className="mt-1 w-full min-h-11 rounded-xl border border-primary-200 p-2.5 bg-white"/></label>
       {costRange&&<div className="border-t border-primary-200 pt-2"><p className="text-xs text-primary-800 font-bold">{actualCount?'Coste por persona':'Coste orientativo por persona'}</p><p className="font-black text-xl text-primary-800">{costRange}</p></div>}
      </div>}
      <div ref={checkoutRef} className={styles.checkoutStart+" mt-4 rounded-xl bg-slate-50 p-3 text-sm"}><strong>Recogida:</strong> {date?<span className="capitalize">{fullDate(date)}{other?' (consultar)':''}</span>:<button className="text-primary-700 underline" onClick={chooseDateScroll}>Seleccionar fecha</button>}</div>
      <label className="block mt-3 text-sm font-bold text-slate-700" htmlFor="pickup-time">Hora de recogida<select ref={pickupTimeRef} id="pickup-time" value={pickupTime} onChange={e=>setPickupTime(e.target.value)} className="mt-1 w-full min-h-12 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-900 focus:ring-2 focus:ring-primary-400"><option value="">Seleccionar hora</option>{pickupTimes.map(time=><option key={time} value={time}>{time} h</option>)}</select></label>
      <label className="block mt-3 text-xs font-bold text-slate-600">Observaciones (opcional)<textarea className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-sm font-normal" rows={2} maxLength={300} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Algo que quieras comentarnos"/></label>
      <div className="mt-3 rounded-xl bg-[#fbf4e6] p-3 text-sm"><strong>50 % de anticipo del menú navideño y 100 % de la pata asada.</strong>{selected.length>0&&<><p>Anticipo del menú · {money(Math.ceil(total/2))}</p>{pataQty>0&&<p>Pata asada · {money(pataCost)} (cupo por confirmar)</p>}<p className="font-bold">Al confirmar · {money(Math.ceil(total/2)+pataCost)}</p><p>En recogida · {money(Math.floor(total/2))}</p></>}</div>
      {whatsapp?<a className="block text-center rounded-2xl bg-[#16803d] text-white font-black px-4 py-4 mt-4 hover:bg-[#116832]" target="_blank" rel="noreferrer" href={whatsapp} onClick={e=>{if(!isNavidadPickupAllowed(date,canaryDate(),Date.now(),other?undefined:catalog.days.find(d=>d.date===date)?.cutoff)){e.preventDefault();setClock(Date.now());setCurrentDate(canaryDate());chooseDateScroll()}}}>Enviar menú por WhatsApp</a>:<button className={primary+' w-full mt-4'} disabled={!selected.length||preview||!canChooseOther} onClick={()=>{if(!validDate)chooseDateScroll();else pickupTimeRef.current?.focus()}}>{preview?'Vista previa · sin envío':!selected.length?'Añade productos':!date?'Elegir fecha de recogida':!validDate?'Elige una fecha dentro del plazo de reservas':pataQty&&!pataOK?'Revisa la pata asada':'Elegir hora de recogida'}</button>}
      {!preview&&(shareUrl?<a className="block text-center border border-primary-300 rounded-2xl bg-white text-primary-800 font-bold px-4 py-3.5 mt-2 hover:bg-primary-50" target="_blank" rel="noreferrer" href={shareUrl} onClick={e=>{if(typeof navigator.share==='function'&&shareText){e.preventDefault();void navigator.share({text:shareText}).catch(error=>{if(error?.name!=='AbortError')window.location.assign(shareUrl)})}}}>Compartir menú con amigos y familiares</a>:<button type="button" className="w-full text-center border border-slate-200 rounded-2xl text-slate-400 font-bold px-4 py-3.5 mt-2 cursor-not-allowed" disabled>Compartir menú con amigos y familiares</button>)}
      <p className="mt-3 text-xs text-slate-500 leading-relaxed">No estás realizando una compra ni un pago. AriMar confirmará disponibilidad y te enviará el enlace de pago por WhatsApp.</p>
      <p className="text-xs text-slate-500 mt-1">{siteConfig.address.street}, Playa de Arinaga.</p>
     </aside>
    </div>
   </>}
  </div>
  <dialog ref={photoDialog} aria-labelledby="navidad-photo-title" onClose={()=>setPhoto(null)} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}} className="m-auto max-h-[92dvh] w-[calc(100%-24px)] max-w-3xl overflow-auto rounded-2xl border border-[#d6bc8d] bg-[#fffdfa] p-0 text-slate-800 shadow-2xl backdrop:bg-slate-950/80"><div className="flex items-center justify-between gap-3 bg-[#123b3d] px-4 py-3 text-white"><h2 id="navidad-photo-title" className="min-w-0 text-base font-bold sm:text-xl">{photo?.name}</h2><button type="button" aria-label="Cerrar fotografía" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-2xl hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white" onClick={()=>photoDialog.current?.close()}>×</button></div>{photo&&<img src={photo.url} alt={photo.name} className="mx-auto max-h-[calc(92dvh-80px)] w-full object-contain"/>}{photo&&Object.values(photos).includes(photo.url)&&<p className="p-2 text-center text-xs text-slate-600">Imagen orientativa de presentación</p>}</dialog>
  {seasonOpen&&catalog.enabled&&selected.length>0&&!summaryVisible&&<div className={styles.mobileBar+' fixed bottom-0 inset-x-0 z-40 backdrop-blur shadow-xl'}><div className="mx-auto max-w-lg flex items-center justify-between gap-3"><button className="text-left min-w-0 min-h-11" onClick={summary}><p className="text-xs text-slate-500">{selected.length} elaboraciones</p><strong className="text-xl whitespace-nowrap">{money(total+pataCost)}</strong></button>{whatsapp?<button className="rounded-2xl bg-[#16803d] px-4 py-3.5 min-h-11 font-black text-white shrink-0" onClick={summary}>Revisar y enviar →</button>:<button className={primary+' min-h-11 shrink-0'} onClick={summary}>Ver menú →</button>}</div></div>}
 </div>
}


