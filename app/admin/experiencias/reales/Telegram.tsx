'use client'
import {useRef,useState} from 'react'

export default function Telegram(){
 const [code,setCode]=useState(''),[title,setTitle]=useState(''),[busy,setBusy]=useState(false)
 const [error,setError]=useState(''),[ready,setReady]=useState(false),[copied,setCopied]=useState(false)
 const input=useRef<HTMLInputElement>(null)
 async function run(action:'identify'|'connect'|'disconnect'|'status'|'menu'){
  const needsToken=action==='identify'||action==='connect'
  const token=needsToken?input.current?.value.trim():undefined
  if(needsToken&&!token){setError('Pega primero la clave de BotFather.');return}
  if(action==='disconnect'&&!window.confirm('¿Desconectar el grupo y borrar la clave guardada?'))return
  setBusy(true);setError('')
  try{
   const r=await fetch('/api/navidad/admin/experiencias/telegram',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({action,code,token})})
   const data=await r.json()
   if(!r.ok){setError(data.error||'Revisa la conexión.');return}
   if(action==='identify'){
    const key='arimar-pair-'+data.username
    let nonce=Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('')
    try{
     const [old,at]=(sessionStorage.getItem(key)||'').split(':')
     if(/^[a-f0-9]{16}$/.test(old)&&Date.now()-Number(at)<900000)nonce=old
     else sessionStorage.setItem(key,nonce+':'+Date.now())
    }catch{}
    setCode('/vincular@'+data.username+' '+nonce);setCopied(false);return
   }
   if(input.current)input.current.value=''
   setCode('')
   setTitle(data.title);setReady(true)
   if(data.failed)setError('Falló el último aviso. Revisa las solicitudes en el panel y los permisos del bot.')

  }catch{setError('No se pudo conectar. Inténtalo otra vez.')}finally{setBusy(false)}
 }
 return <details id="telegram" style={{padding:16,background:'#ecf6f3',color:'#134742',borderRadius:14,margin:'12px 0'}} onToggle={e=>{if(e.currentTarget.open&&!ready&&!busy)void run('status')}}>
  <summary style={{cursor:'pointer',fontWeight:800}}>Avisos por Telegram</summary>
  {ready&&(title?<><p>Grupo conectado · <strong>{title}</strong></p><p>Las nuevas solicitudes del formulario y de lista de espera llegarán al grupo.</p>
   <button disabled={busy} onClick={()=>run('menu')}>Enviar menú al grupo</button>
   <button disabled={busy} onClick={()=>run('disconnect')}>Desconectar</button></>:<>
   <p>1. Pega la clave de BotFather aquí. No la envíes al grupo.</p>
   <label>Clave del bot<input type="password" autoComplete="off" disabled={busy} onChange={()=>{setCode('');setError('')}} ref={input} style={{display:'block',background:'white',padding:10,width:'100%',border:'1px solid #8da7a2',borderRadius:8}}/></label>
   {!code?<button disabled={busy} onClick={()=>run('identify')}>Comprobar clave</button>:<>
    <p><strong>Clave válida · {code.split(' ')[0].slice(9)}</strong></p>
    <p>2. Copia el mensaje entero y envíalo al grupo privado con el bot. Incluye el nombre del bot y los números del final.</p>
    <code style={{userSelect:'all',display:'block',overflowWrap:'anywhere',padding:10,background:'white'}}>{code}</code>
    <button onClick={async()=>{try{await navigator.clipboard.writeText(code);setCopied(true);setError('')}catch{setError('Selecciona el mensaje para copiarlo manualmente.')}}}>{copied?'Copiado · Volver a copiar':'Copiar mensaje'}</button>
    <p>3. Vuelve aquí en menos de 15 minutos. El bot responderá al pulsar el botón de abajo.</p>
    <button disabled={busy} onClick={()=>run('connect')}>Conectar y enviar prueba</button>
   </>}
  </>)}
  {busy&&<p role="status">Comprobando…</p>}{error&&<p style={{background:'#fff0df',color:'#81320f',padding:12,fontWeight:700}} role="alert">{error}</p>}
 </details>
}
