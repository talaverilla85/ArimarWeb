'use client'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useEffect,useRef,useState} from 'react'
import Logo from './Logo'
import {siteConfig} from '@/lib/siteConfig'
import type {Banner} from '@/lib/avisosWeb'

const main=[['/carta','Carta'],['/encargos','Catering y encargos'],['/experiencias','Experiencias']]
const about=[['/nuestra-cocina','Nuestra cocina'],['/valores','Valores'],['/sin-gluten-gran-canaria','100 % sin gluten'],['/preguntas-frecuentes','Preguntas frecuentes']]
const mobile=[main[0],['/encargos','Catering para recoger y celebraciones'],['/experiencias','AriMar Experiencias'],about[2],about[0],about[1],['/contacto','Ubicación y contacto'],about[3]]

export default function Header(){
 const path=usePathname()
 const [menu,setMenu]=useState(''),[banner,setBanner]=useState<Banner|null>(null)
 const header=useRef<HTMLElement>(null),toggle=useRef<HTMLButtonElement>(null),more=useRef<HTMLButtonElement>(null)
 const publicPage=path!==siteConfig.landingPath&&!path.startsWith('/admin')&&!path.startsWith('/mostrador')
 useEffect(()=>{setMenu('')},[path])
 useEffect(()=>{
  if(!publicPage)return
  let active=true
  async function refresh(){
   if(document.hidden)return
   try{
    const r=await fetch('/api/aviso',{cache:'no-store'})
    const value=r.ok?await r.json():null
    if(active)setBanner(value)
   }catch{if(active)setBanner(null)}
  }
  void refresh()
  const timer=setInterval(refresh,60000)
  document.addEventListener('visibilitychange',refresh)
  return ()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',refresh)}
 },[publicPage])
 useEffect(()=>{
  if(!menu)return
  function outside(e:Event){if(!header.current?.contains(e.target as Node))setMenu('')}
  function key(e:KeyboardEvent){if(e.key==='Escape'){setMenu('');(menu==='mobile'?toggle:more).current?.focus()}}
  document.addEventListener('pointerdown',outside);document.addEventListener('focusin',outside);document.addEventListener('keydown',key)
  return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('focusin',outside);document.removeEventListener('keydown',key)}
 },[menu])
 if(path===siteConfig.landingPath)return null
 const style='flex items-center min-h-11 font-medium text-slate-700 hover:text-primary-700 focus-visible:outline-offset-2'
 function item([href,label]:string[]){
  return <Link key={href} href={href} aria-current={path===href?'page':undefined} className={style+(path===href?' underline underline-offset-4':'')} onClick={()=>setMenu('')}>{label}</Link>
 }
 return <>
  {publicPage&&banner&&path!==banner.href&&<Link href={banner.href===siteConfig.landingPath?siteConfig.pickupUrl:banner.href} onClick={()=>setMenu('')} className="block bg-[#164c46] px-4 py-2 text-center text-sm font-semibold text-[#fff4d8] hover:bg-[#103b36] break-words">{banner.label} <span aria-hidden="true">→</span></Link>}
  <div className="sticky top-0 z-50 h-0">
   <header ref={header} onClick={e=>{if((e.target as Element).closest("a"))setMenu("")}} className="border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-sm">
    <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
     <div className="flex h-16 items-center justify-between md:h-20">
      <Logo/>
      <nav aria-label="Principal" className="hidden items-center gap-6 text-sm lg:flex">
       {main.map(item)}
       <div className="relative">
        <button ref={more} className={style} aria-expanded={menu==='about'} aria-controls="arimar-about" onClick={()=>setMenu(menu==='about'?'':'about')}>Conócenos <span className="ml-1" aria-hidden="true">⌄</span></button>
        <div id="arimar-about" hidden={menu!=='about'} className="absolute left-0 top-full w-56 rounded-2xl border border-slate-200 bg-white px-5 py-2 shadow-xl">{about.map(item)}</div>
       </div>
       {item(['/contacto','Ubicación'])}
      </nav>
      <div className="flex items-center gap-1 sm:gap-4">
       <Link href={siteConfig.pickupUrl} onClick={()=>setMenu('')} className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-600 md:px-6 md:py-2.5">Pedir</Link>
       <button ref={toggle} onClick={()=>setMenu(menu==='mobile'?'':'mobile')} className="p-2 text-slate-600 lg:hidden" aria-label={menu==='mobile'?'Cerrar menú':'Abrir menú'} aria-expanded={menu==='mobile'} aria-controls="arimar-mobile">
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menu==='mobile'?'M6 18L18 6M6 6l12 12':'M4 6h16M4 12h16M4 18h16'}/></svg>
       </button>
      </div>
     </div>
     <nav aria-label="Menú móvil" id="arimar-mobile" hidden={menu!=='mobile'} className="max-h-[70dvh] overflow-y-auto border-t border-slate-200 bg-white px-2 py-2 lg:hidden">{mobile.map(item)}</nav>
    </div>
   </header>
  </div>
 </>
}
