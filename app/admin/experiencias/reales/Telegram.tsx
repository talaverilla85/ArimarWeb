'use client'
import {useRef,useState} from 'react'

export default function Telegram(){
 const [code,setCode]=useState(''),[title,setTitle]=useState(''),[busy,setBusy]=useState(false)
 const [error,setError]=useState(''),[ready,setReady]=useState(false),[copied,setCopied]=useState(false)
 const input=useRef<HTMLInputElement>(null)
 async function run(action:string){
  if(action==='disconnect'&&!window.confirm('¿Desconectar el grupo y borrar la clave guardada?'))return
  setBusy(true);setError('')
  try{
   const r=await fetch('/api/navidad/admin/experiencias/telegram',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action,code,token:action==='connect'?input.current?.value:undefined})})
   const data=await r.json()
   if(!r.ok){setError(data.error||'Revisa la conexión.');return}
   if(input.current)input.current.value=''
   setTitle(data.title);setReady(true)
   if(data.failed)setError('Falló el último aviso. Revisa las solicitudes en el panel y los permisos del bot.')
   if(!data.title&&!code)setCode('/vincular_'+Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join(''))
  }catch{setError('No se pudo conectar. Inténtalo otra vez.')}finally{setBusy(false)}
 }
 return <details id="telegram" style={{padding:16,background:'#ecf6f3',color:'#134742',borderRadius:14,margin:'12px 0'}} onToggle={e=>{if(e.currentTarget.open&&!ready&&!busy)void run('status')}}>
  <summary style={{cursor:'pointer',fontWeight:800}}>Avisos por Telegram</summary>
  {ready&&(title?<><p>Grupo conectado · <strong>{title}</strong></p><p>Las nuevas solicitudes del formulario y de lista de espera llegarán al grupo.</p>
   <button disabled={busy} onClick={()=>run('disconnect')}>Desconectar</button></>:<>
   <p>1. Envía este código como mensaje en el grupo privado donde está el bot de Experiencias. Conecta en los 15 minutos siguientes.</p>
   <code style={{userSelect:'all',display:'block',overflowWrap:'anywhere'}}>{code}</code>
   <button onClick={async()=>{try{await navigator.clipboard.writeText(code);setCopied(true)}catch{setError('Selecciona el código para copiarlo manualmente.')}}}>{copied?'Copiado':'Copiar código'}</button>
   <p>2. Pega aquí la clave del bot que te dio BotFather. Se guardará cifrada en el servidor. No la envíes al grupo.</p>
   <label>Clave de Telegram<input type="password" autoComplete="off" ref={input} style={{display:'block',background:'white',padding:10,width:'100%',border:'1px solid #8da7a2',borderRadius:8}}/></label>
   <p>El grupo recibirá una prueba y, después, avisos sin nombres ni datos de contacto.</p>
   <button disabled={busy} style={{background:'#126a69',color:'white',borderRadius:10,padding:12,fontWeight:700}} onClick={()=>run('connect')}>Conectar y enviar prueba</button>
  </>)}
  {busy&&<p role="status">Comprobando…</p>}{error&&<p role="alert">{error}</p>}
 </details>
}
