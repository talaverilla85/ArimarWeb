'use client'
import {useEffect,useMemo,useRef,useState, type FormEvent} from 'react'
import {categories,dateLabel,money,type Catalog,type Product,type AdminData,type Item} from '@/lib/navidadTypes'
import {getWhatsAppUrl,siteConfig} from '@/lib/siteConfig'
import Link from 'next/link'
const primary='rounded-2xl bg-primary-500 px-5 py-3.5 font-bold text-white hover:bg-primary-600 disabled:opacity-40 disabled:cursor-not-allowed'
const field='w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 focus:ring-2 focus:ring-primary-400'
type Receipt={reference:string;totalCents:number;expiresAt:string;status:string}
const empty:Catalog={enabled:false,days:[],products:[],slots:[]}
const sampleDate='2026-12-24'
const sample=[{category:'entrantes',name:'Paté de mejillones',unit:'Envase · 200 g',price_cents:500},{category:'principales',name:'Costillas',unit:'Costillar',price_cents:1500,image:'/images/arimar-20261023-costillas-asadas.webp'},{category:'salsas',name:'Salsa Pedro Ximénez',unit:'Envase',price_cents:350},{category:'guarniciones',name:'Papas panaderas',unit:'Ración',price_cents:450}].map((p,i)=>({id:'demo-'+i,description:'',servings:'',allergens:'Pendiente de validar',active:true,sort_order:i,video:'',image:p.image||'',available:15,...p})) as Product[]
export default function NavidadShop(){
 const [preview,setPreview]=useState(false),[catalog,setCatalog]=useState<Catalog>(empty),[loading,setLoading]=useState(true),[error,setError]=useState(''),[date,setDate]=useState(''),[slot,setSlot]=useState(''),[category,setCategory]=useState('todos'),[cart,setCart]=useState<Record<string,number>>({}),[checkout,setCheckout]=useState(false),[receipt,setReceipt]=useState<Receipt|null>(null),[busy,setBusy]=useState(false),[contact,setContact]=useState({name:'',phone:'',email:'',notes:'',consent:false})
 const requestKey=useRef<{fingerprint:string;key:string}|null>(null)
 const cartRef=useRef<HTMLDivElement>(null)
 const [reload,setReload]=useState(0)
 useEffect(()=>{
  let alive=true
  const p=new URLSearchParams(location.search).get('vista')==='previa'
  if(p){
   fetch('/api/navidad/admin',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Inicia sesión en administración para ver la demostración.');return r.json() as Promise<AdminData>}).then(d=>{
    if(!alive)return
    setPreview(true);const products=d.products.filter(x=>x.active&&x.price_cents!==null)
    setCatalog({enabled:true,days:[{date:sampleDate,open:true,slots:['11:30','12:00','13:00','14:00','15:00'],slot_limit:10,cutoff:'',availableSlots:['11:30','12:00','13:00','14:00','15:00']}],products:products.length?products.map(x=>({...x,available:10})):sample,slots:['11:30','12:00','13:00','14:00','15:00']});setDate(sampleDate);setLoading(false)
   }).catch((e)=>{if(alive){setError(e.message);setLoading(false)}})
  }else{
   fetch('/api/navidad',{cache:'no-store'}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);return d as Catalog}).then(d=>{if(alive){setCatalog(d);setDate(d.days[0]?.date||'');if(!d.days.length)setLoading(false)}}).catch(()=>{if(alive){setError('No hemos podido cargar las fechas. Vuelve a intentarlo.');setLoading(false)}})
  }
  return()=>{alive=false}
 },[])
 useEffect(()=>{
  if(!date||preview)return
  const ctrl=new AbortController();setLoading(true);setError('')
  fetch('/api/navidad?date='+encodeURIComponent(date),{cache:'no-store',signal:ctrl.signal}).then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error);return d as Catalog}).then(d=>{
   setCatalog(d);setSlot(s=>d.slots.includes(s)?s:'');setCart(old=>Object.fromEntries(Object.entries(old).flatMap(([id,qty])=>{const p=d.products.find(x=>x.id===id);const q=Math.min(qty,p?.available||0);return q>0?[[id,q]]:[]})));setLoading(false)
  }).catch(e=>{if(e.name!=='AbortError'){setError('No hemos podido actualizar la disponibilidad.');setLoading(false)}})
  return()=>ctrl.abort()
 },[date,preview,reload])
 const selected=useMemo(()=>catalog.products.filter(p=>cart[p.id]>0&&p.price_cents!==null),[catalog.products,cart])
 const total=selected.reduce((sum,p)=>sum+cart[p.id]*(p.price_cents||0),0),count=selected.reduce((sum,p)=>sum+cart[p.id],0)
 function quantity(p:Product,delta:number){setCart(old=>({...old,[p.id]:Math.max(0,Math.min(100,p.available||0,(old[p.id]||0)+delta))}))}
 function chooseDate(next:string){
  if(next===date)return
  if(count&&!window.confirm('Al cambiar de fecha revisaremos los productos y cantidades disponibles. ¿Continuar?'))return
  setDate(next);setSlot('');setCheckout(false);setReceipt(null)
 }
 async function submit(e:FormEvent){
  e.preventDefault();if(busy||!count||!slot||!contact.consent||loading)return
  if(preview){setReceipt({reference:'DEMO-0001',totalCents:total,status:'PENDING',expiresAt:''});setCheckout(false);return}
  setBusy(true);setError('')
  const items:Item[]=selected.map(p=>({id:p.id,qty:cart[p.id],priceCents:p.price_cents!}))
  const payload={date,slot,...contact,items}
  const fingerprint=JSON.stringify(payload)
  if(requestKey.current?.fingerprint!==fingerprint)requestKey.current={fingerprint,key:crypto.randomUUID()}
  try{
   const r=await fetch('/api/navidad',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...payload,key:requestKey.current.key})})
   const d=await r.json();if(!r.ok)throw Error(d.error||'No se pudo enviar la solicitud.')
   setReceipt(d);setCart({});setCheckout(false)
  }catch(e){setError(e instanceof Error?e.message:'No se pudo realizar la solicitud.')}
  finally{setBusy(false)}
 }
 const products=catalog.products.filter(p=>category==='todos'||p.category===category)
 return <div className="min-h-screen bg-[#fffaf2] pt-16 md:pt-20 pb-28 lg:pb-10 text-slate-800">
  <section className="relative overflow-hidden bg-[#123b3d] text-white px-5 sm:px-8 py-12 md:py-16">
   <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#397879,_transparent_60%)] opacity-70"/>
   <div className="relative mx-auto max-w-6xl grid md:grid-cols-[1.4fr_1fr] gap-8 items-center">
    <div><p className="text-sm font-bold uppercase tracking-[.22em] text-[#edc487]">AriMar · Navidad 2026</p>
     <h1 className="mt-4 text-4xl sm:text-6xl font-black tracking-tight leading-[1.03]">Navidad<br/><span className="text-[#f4d6a5]">a tu gusto.</span></h1>
     <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/90">Esta Navidad, disfruta de tu mesa sin pasar el día en la cocina. Elige lo que te apetezca, en las cantidades que necesites.</p>
     <div className="mt-6 flex flex-wrap gap-2 text-sm"><span className="rounded-full bg-white/10 border border-white/30 px-3 py-2">100% sin gluten</span><span className="rounded-full bg-white/10 border border-white/30 px-3 py-2">Recogida en Playa de Arinaga</span><span className="rounded-full bg-white/10 border border-white/30 px-3 py-2">Sin menú obligatorio</span></div>
    </div>
    <div className="relative rounded-[2rem] overflow-hidden border border-white/20 shadow-xl h-52 md:h-72">
     <img src="/images/arimar-20261023-costillas-asadas.webp" alt="Costillas asadas de AriMar" className="w-full h-full object-cover"/>
     <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-12 text-sm font-semibold">Todo el sabor de AriMar, en tu mesa.</div>
    </div>
   </div>
  </section>
  <div className="mx-auto max-w-6xl px-4 sm:px-6">
   {preview&&<div className="mt-5 rounded-xl border border-amber-300 bg-amber-100 p-4 text-amber-900 font-bold">VISTA PREVIA PRIVADA · Ejemplos, precios y horarios de demostración. No crea pedidos ni cobros. <Link className="underline" href="/admin/navidad">Volver a administración</Link></div>}
   {error&&<div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">{error} <button type="button" className="underline font-bold" onClick={()=>date?setReload(x=>x+1):location.reload()}>Actualizar</button></div>}
   {receipt?<section className="my-8 rounded-3xl border border-primary-200 bg-white p-7 shadow-sm">
    <div className="text-4xl text-primary-500">✓</div><h2 className="mt-3 text-3xl font-black">{preview?'Demostración completada':'¡Solicitud recibida!'}</h2>
    <p className="mt-3 text-lg">Referencia <strong className="text-primary-700">{receipt.reference}</strong></p><p className="mt-1">{dateLabel(date)} · {slot} h · {money(receipt.totalCents)}</p>
    <p className="my-4 text-slate-600">{preview?'No se ha guardado ningún pedido real.':'Tu encargo está pendiente de confirmación por AriMar. Hemos reservado provisionalmente las unidades durante un máximo de 24 horas; te contactaremos para confirmar el pedido y acordar el pago. No se ha realizado ningún cobro.'}</p>
    {!preview&&<a href={getWhatsAppUrl('Hola AriMar, he enviado mi solicitud de Navidad '+receipt.reference+'.')} className={primary+' inline-block'}>Consultar por WhatsApp</a>}
    <button className="ml-3 text-primary-700 font-semibold underline" onClick={()=>{setReceipt(null);setCart({});setCheckout(false);setReload(x=>x+1)}}>Volver a la carta</button>
   </section>:!catalog.enabled?(<section className="my-8 bg-white border border-slate-200 rounded-3xl p-8 text-center">
    <p className="text-xs font-bold tracking-widest uppercase text-primary-600">{loading?'Cargando':'En preparación'}</p><h2 className="mt-2 text-3xl font-black">Estamos preparando nuestra carta de Navidad</h2><p className="mt-3 text-slate-600">Pronto podrás elegir tus platos y reservar la fecha de recogida. Mientras tanto, puedes consultarnos o solicitar tu pata asada en su página habitual.</p>
    <div className="flex flex-wrap justify-center gap-3 mt-6"><a className={primary} href={getWhatsAppUrl('Hola AriMar, quisiera información sobre los encargos de Navidad.')}>Consultar Navidad</a><Link href="/pata-asada-gran-canaria" className="rounded-2xl border border-primary-500 text-primary-700 font-bold px-5 py-3.5">Reservar pata asada</Link></div>
   </section>):<>
    <section className="relative -mt-2 mb-7 rounded-3xl bg-white border border-[#e5ded2] p-5 sm:p-6 shadow-sm">
     <h2 className="text-xl font-black"><span className="mr-2 inline-flex items-center justify-center rounded-full w-8 h-8 bg-primary-100 text-primary-700">1</span> ¿Cuándo lo recoges?</h2>
     <p className="mt-2 text-sm text-slate-500">La carta y las unidades disponibles dependen del día.</p>
     <div className="mt-4 flex flex-wrap gap-3">{catalog.days.map(d=><button key={d.date} onClick={()=>chooseDate(d.date)} disabled={busy} className={'min-h-12 rounded-2xl border px-4 py-3 font-semibold capitalize '+(date===d.date?'border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-500':'border-slate-200 bg-white hover:border-primary-300')}>{dateLabel(d.date)}</button>)}</div>
     {!catalog.days.length&&!loading&&<p className="mt-4 text-slate-600">No hay fechas abiertas. <a className="underline text-primary-700" href={getWhatsAppUrl('Hola, quisiera consultar disponibilidad de Navidad.')}>Consulta con AriMar.</a></p>}
    </section>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
     <section>
      <h2 className="text-2xl font-black"><span className="mr-2 inline-flex items-center justify-center rounded-full w-8 h-8 bg-primary-100 text-primary-700 text-lg">2</span> Elige a tu gusto</h2>
      <p className="mt-2 text-slate-600 text-sm">Puedes pedir solo entrantes, un principal o cualquier combinación.</p>
      <div className="flex overflow-x-auto gap-2 mt-4 pb-3" aria-label="Categorías">{[{id:'todos',name:'Todo'},...categories].map(c=><button key={c.id} onClick={()=>setCategory(c.id)} className={'whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold border '+(category===c.id?'bg-primary-700 text-white border-primary-700':'bg-white border-slate-200 text-slate-600')}>{c.name}</button>)}</div>
      {loading?<div className="py-12 text-center text-slate-500">Cargando la carta…</div>:!products.length?<p className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-600">No hay elaboraciones disponibles en esta categoría para la fecha seleccionada.</p>:<div className="space-y-7">{categories.filter(c=>products.some(p=>p.category===c.id)).map(c=><div key={c.id}><h3 className="text-xl font-black">{c.name} <span className="font-normal text-sm text-slate-500">{c.desc}</span></h3><div className="mt-3 grid sm:grid-cols-2 gap-4">{products.filter(p=>p.category===c.id).map(p=><article key={p.id} className="flex flex-col overflow-hidden rounded-3xl bg-white border border-[#e5ded2] shadow-sm">
       {p.image?<img loading="lazy" src={p.image} alt={p.name} className="w-full h-40 object-cover"/>:<div className="h-20 bg-gradient-to-br from-primary-50 to-[#fff3dd] flex items-center justify-center text-primary-700 text-sm uppercase tracking-widest font-bold">AriMar · {c.name}</div>}
       <div className="p-4 flex flex-1 flex-col"><div className="flex items-start justify-between gap-2"><h4 className="text-lg font-black leading-snug">{p.name}</h4><span className="text-lg whitespace-nowrap font-black text-primary-700">{money(p.price_cents||0)}</span></div><p className="text-sm font-semibold text-slate-600 mt-1">{p.unit}{p.servings?' · '+p.servings:''}</p>{p.description&&<p className="mt-2 text-sm text-slate-600">{p.description}</p>}<details className="my-3 text-xs text-slate-500"><summary className="cursor-pointer">Alérgenos e información</summary><p className="mt-1">{p.allergens}</p>{p.video&&<a className="text-primary-700 underline" href={p.video} target="_blank" rel="noreferrer">Ver preparación y emplatado</a>}</details>
        <div className="mt-auto">{(p.available||0)>0?<div className="flex items-center justify-between gap-2"><span className="text-xs text-slate-500">{(p.available||0)<5?'Últimas unidades':''}</span>{cart[p.id]>0?<div className="inline-flex items-center bg-primary-50 rounded-xl"><button className="w-12 h-12 text-xl font-black" aria-label={'Quitar '+p.name} onClick={()=>quantity(p,-1)}>−</button><span className="w-7 text-center font-black">{cart[p.id]}</span><button aria-label={'Añadir '+p.name} disabled={cart[p.id]>=Math.min(p.available||0,100)} className="w-12 h-12 text-xl font-black disabled:opacity-30" onClick={()=>quantity(p,1)}>+</button></div>:<button className={primary+' py-2 min-h-12'} onClick={()=>quantity(p,1)}>+ Añadir</button>}</div>:<span className="text-sm text-slate-500 font-semibold">Agotado para este día</span>}</div>
       </div>
      </article>)}</div></div>)}</div>}
      <div className="mt-6 rounded-2xl bg-[#f7ecdb] p-5"><h3 className="font-bold">¿Quieres una pata asada entera?</h3><p className="mt-1 text-sm text-slate-600">Tiene su calendario de reservas habitual, independiente de este encargo.</p><Link className="inline-block mt-2 text-primary-700 font-bold underline" href="/pata-asada-gran-canaria">Consultar disponibilidad de pata asada →</Link></div>
     </section>
     <aside ref={cartRef} className="lg:sticky lg:top-24 self-start rounded-3xl bg-white border border-[#e5ded2] shadow-sm p-5 scroll-mt-24">
      <h2 className="text-xl font-black">Tu encargo <span className="ml-1 text-sm text-primary-600">{count} uds.</span></h2>
      {count===0?<p className="my-5 text-sm text-slate-500">Añade lo que te apetezca. No hay un mínimo de categorías.</p>:<ul className="my-4 divide-y">{selected.map(p=><li key={p.id} className="py-3 flex items-center gap-2"><div className="flex-1"><p className="font-semibold">{p.name}</p><p className="text-xs text-slate-500">{cart[p.id]} × {money(p.price_cents||0)}</p><button className="text-xs underline text-slate-500" onClick={()=>setCart(old=>({...old,[p.id]:0}))}>Eliminar</button></div><strong>{money(cart[p.id]*(p.price_cents||0))}</strong></li>)}</ul>}
      <div className="flex justify-between border-t pt-4 text-lg font-black"><span>Total (IGIC incl.)</span><span>{money(total)}</span></div>
      <button disabled={!count||loading||!date} className={primary+' mt-4 w-full'} onClick={()=>setCheckout(true)}>Elegir hora y reservar</button><p className="mt-3 text-xs text-slate-500">Solicitud sujeta a confirmación. Sin cobro online.</p>
     </aside>
    </div>
   </>}
  </div>
  {catalog.enabled&&!receipt&&count>0&&!checkout&&<div className="fixed bottom-0 inset-x-0 z-40 lg:hidden border-t bg-white/95 backdrop-blur p-3 shadow-xl"><div className="mx-auto max-w-lg flex items-center justify-between gap-3"><div><p className="text-xs text-slate-500">{count} unidades · IGIC incl.</p><strong className="text-xl">{money(total)}</strong></div><button className={primary} onClick={()=>cartRef.current?.scrollIntoView({behavior:'smooth'})}>Ver encargo →</button></div></div>}
  {checkout&&<div role="dialog" aria-modal="true" aria-labelledby="checkout-title" className="fixed inset-0 z-[80] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"><div className="w-full max-w-xl max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-7"><div className="flex justify-between items-center"><h2 id="checkout-title" className="text-2xl font-black">Termina tu encargo</h2><button className="h-12 w-12 rounded-xl bg-slate-100 font-bold text-xl" disabled={busy} onClick={()=>setCheckout(false)} aria-label="Cerrar">×</button></div><p className="mt-1 capitalize text-slate-600">{dateLabel(date)} · {money(total)}</p>
   <form onSubmit={submit} className="mt-4 space-y-4">
    <fieldset><legend className="font-bold mb-2">Hora de recogida</legend><div className="flex flex-wrap gap-2">{catalog.slots.map(t=><button type="button" key={t} onClick={()=>setSlot(t)} className={'rounded-xl border min-h-12 px-4 font-bold '+(slot===t?'bg-primary-50 border-primary-500 text-primary-700':'border-slate-200')}>{t}</button>)}</div></fieldset>
    <label className="block font-semibold">Nombre y apellidos<input className={field} required maxLength={120} autoComplete="name" value={contact.name} onChange={e=>setContact(c=>({...c,name:e.target.value}))}/></label>
    <label className="block font-semibold">Teléfono de contacto<input className={field} required type="tel" maxLength={30} autoComplete="tel" value={contact.phone} onChange={e=>setContact(c=>({...c,phone:e.target.value}))}/></label>
    <label className="block font-semibold">Correo electrónico (opcional)<input className={field} type="email" maxLength={160} autoComplete="email" value={contact.email} onChange={e=>setContact(c=>({...c,email:e.target.value}))}/></label>
    <label className="block font-semibold">Observaciones (opcional)<textarea className={field} rows={2} maxLength={500} value={contact.notes} onChange={e=>setContact(c=>({...c,notes:e.target.value}))}/></label>
    <label className="flex gap-3 items-start text-sm"><input type="checkbox" required className="mt-1 w-5 h-5" checked={contact.consent} onChange={e=>setContact(c=>({...c,consent:e.target.checked}))}/><span>He leído la <Link href="/legal/privacidad" target="_blank" className="underline">política de privacidad</Link> y solicito que AriMar contacte conmigo para tramitar este encargo.</span></label>
    {error&&<p role="alert" className="bg-red-50 text-red-800 rounded-xl p-3">{error}</p>}
    <p className="text-sm text-slate-600">Recogida: {siteConfig.address.street}, Playa de Arinaga. Te confirmaremos disponibilidad y forma de pago.</p>
    <button disabled={busy||!slot||!contact.consent||!count} className={primary+' w-full'}>{busy?'Enviando…':preview?'Simular solicitud':'Enviar solicitud · '+money(total)}</button>
   </form></div></div>}
 </div>
}
