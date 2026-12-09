export const dynamic='force-static'
export function GET(){
 return new Response("self.addEventListener('install',()=>self.skipWaiting());\nself.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));\nself.addEventListener('fetch',event=>{if(event.request.method==='GET' && event.request.mode==='navigate'){event.respondWith(fetch(event.request,{cache:'no-store'}))}});",{headers:{'Content-Type':'text/javascript; charset=utf-8','Cache-Control':'no-store, max-age=0','Service-Worker-Allowed':'/admin'}})
}
