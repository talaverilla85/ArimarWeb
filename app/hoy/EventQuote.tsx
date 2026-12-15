'use client'
import {useState} from 'react'
import {getWhatsAppUrl} from '@/lib/siteConfig'
import s from './hoy.module.css'

const usual=[
 ['Cumpleaños','Bandejas de croquetas, tortilla y pollo crujiente para compartir mientras llegan los invitados.'],
 ['Comida familiar','Una pata asada con papas y alioli para poner en el centro de la mesa.'],
 ['Empresa','Raciones individuales para el equipo o bandejas para compartir en una reunión.'],
 ['Otro evento','Cuéntanos qué tienes en mente y te ayudamos a elegir los platos y calcular las cantidades.']
]
export default function EventQuote({celebrations=false}:{celebrations?:boolean}={}){
 const occasions=celebrations?[...usual.slice(0,2),['Comunión o bautizo','Podemos combinar un picoteo para compartir con un asado y guarniciones para grandes y pequeños.'],...usual.slice(2)]:usual
 const [notes,setNotes]=useState('')
 const [choice,select]=useState(0)
 const [date,setDate]=useState(''),[people,setPeople]=useState('')
 const [name,idea]=occasions[choice]
 const text=['Hola, AriMar. Me gustaría pedir un presupuesto.', 'Tipo de evento: '+name,
  date&&'Fecha: '+date.split('-').reverse().join('/'),
  people&&'Personas: '+people,
  celebrations&&notes.trim()&&'Detalles: '+notes.trim(),
  '¿Qué menú y cantidades me recomendáis?'].filter(Boolean).join('\n')
 return <div className={s.quote}>
  <div className={s.options} role="group" aria-label="Tipo de evento">
   {occasions.map(([label],i)=><button type="button" aria-pressed={i===choice} key={label} onClick={()=>select(i)}>{label}</button>)}
  </div>
  <p aria-live="polite">{idea}</p>
  <div className={s.inputs}>
   <label>Fecha, si la sabes<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label>
   <label>Personas aprox.<input type="text" inputMode="numeric" placeholder="Ej. 20" maxLength={5} value={people} onChange={e=>setPeople(e.target.value.replace(/\D/g,'').replace(/^0+/,''))}/></label>
  </div>
  {celebrations&&<label>Detalles del encargo (opcional)<textarea rows={2} maxLength={400} placeholder="Adultos y niños, platos que os apetecen, hora de recogida…" value={notes} onChange={e=>setNotes(e.target.value)}/></label>}
  <a className={s.action} href={getWhatsAppUrl(text)}>Pedir presupuesto por WhatsApp →</a>
 </div>
}
