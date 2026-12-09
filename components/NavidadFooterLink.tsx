'use client'
import {useEffect,useState} from 'react'
import Link from 'next/link'
import {isNavidadCampaignOpen} from '@/lib/navidadSeason'
export default function NavidadFooterLink(){
 const [open,setOpen]=useState(true)
 useEffect(()=>{const update=()=>setOpen(isNavidadCampaignOpen());update();const timer=window.setInterval(update,60000);return()=>window.clearInterval(timer)},[])
 return open?<li><Link href="/navidad" className="text-sm text-slate-600 underline underline-offset-2 hover:text-primary-500 hover:decoration-2 focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:outline-none rounded transition-colors">Menús de Navidad 2026 sin gluten</Link></li>:null
}
