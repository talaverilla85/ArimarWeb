import Link from 'next/link'
import {nextWorkshop} from '@/lib/agendaPublica'
import {workshopDate,euro} from '@/lib/tallerNavidad'
import s from './hoy.module.css'

export default async function Workshop(){
  const next=await nextWorkshop().catch(()=>undefined)
  if(!next)return null
  const {w,full,href}=next
  return <div className={s.next}>
    <strong>{w.title}</strong>
    <p>{workshopDate(w.date)} · {w.time} h</p>
    <p>{euro(w.price)} {w.familyExtra===undefined?'por persona':'por adulto y niño'}</p>
    <Link href={href} className={s.action}>{full?'Apuntarme en lista de espera':'Ver taller e inscribirme'} →</Link>
  </div>
}
