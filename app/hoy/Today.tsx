'use client'
import {useEffect,useRef,useState} from 'react'
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Atlantic/Canary',hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
export default function Today(){
 const [message,set]=useState('Consulta la carta y los turnos de recogida.')
 const counted=useRef(false)
 useEffect(()=>{
  function update(){
   const now=clock.format(new Date())
   set(now<'11:30'?'Recogidas desde las 11:30. Consulta los turnos en la carta.':now<'16:00'?'Recogidas hasta las 16:00, según disponibilidad.':'Hoy ya terminó la recogida. Consulta la carta y el próximo turno.')
  }
  function visit(){
   if(counted.current||document.hidden)return
   try{
    const age=Date.now()-Number(localStorage.getItem('cookie_consent_date'))
    if(localStorage.getItem('cookie_consent')!=='accepted'||age<0||!Number.isFinite(age)||age>=730*86400000)return
    let id=localStorage.getItem('arimar_hoy')||''
    const elapsed=Date.now()-Number(localStorage.getItem('arimar_hoy_date'))
    if(!/^[a-f0-9]{32}$/.test(id)||!(elapsed>=0&&elapsed<90*86400000)){
      id=crypto.randomUUID().replaceAll('-','')
      localStorage.setItem('arimar_hoy',id)
      localStorage.setItem('arimar_hoy_date',String(Date.now()))
    }
    counted.current=true
    void fetch('/api/hoy/visitas',{method:'POST',headers:{'X-Arimar-Consent':'accepted'},body:id,keepalive:true,credentials:'omit',referrerPolicy:'strict-origin'}).catch(()=>{})
   }catch{}
  }
  update();visit()
  const timer=setInterval(update,30000)
  window.addEventListener('arimar:consent',visit)
  document.addEventListener('visibilitychange',visit)
  return ()=>{clearInterval(timer);window.removeEventListener('arimar:consent',visit);document.removeEventListener('visibilitychange',visit)}
 },[])
 return <span>{message}</span>
}
