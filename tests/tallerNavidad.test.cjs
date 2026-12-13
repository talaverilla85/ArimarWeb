const test=require('node:test'),assert=require('node:assert/strict'),ts=require('typescript'),fs=require('fs'),path=require('path')
function load(name,resolve){
 const ex={}
 const src=fs.readFileSync(path.join(__dirname,'../lib/'+name+'.ts'),'utf8')
 new Function('exports','require',ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(ex,resolve)
 return ex
}
const m=load('tallerNavidad',require)
function setup(){
 let record={revision:0,data:{entries:[],hits:[],capacity:12,paused:false}}
 const db=()=>async(q,...args)=>{
  if(q[0].includes('SELECT'))return [structuredClone(record)]
  if(record.revision!==args[2])return []
  record={revision:record.revision+1,data:JSON.parse(args[0])}
  return [{revision:record.revision}]
 }
 const mock={db,json:(x,status=200)=>({x,status}),authenticated:req=>req.auth,validOrigin:req=>req.valid,body:req=>req.d}
 const {register}=load('tallerRegistro',n=>n==='./navidadDb'?mock:n==='./tallerNavidad'?m:require(n))
 return (d,admin=false,auth=admin,valid=true)=>register({method:d?'POST':'GET',headers:new Headers(),valid,auth,d},admin)
}
const sample={action:'request',adults:1,kids:2,name:'Prueba',phone:'600000001',email:'demo@example.org',privacy:true}
test('real workshop: private roster, public request, manual priority, no overbooking',async t=>{
 const old=Date.now,secret=process.env.PATA_ADMIN_SESSION_SECRET
 Date.now=()=>Date.parse('2026-12-13T10:00Z')
 process.env.PATA_ADMIN_SESSION_SECRET='test'
 t.after(()=>{Date.now=old;if(secret===undefined)delete process.env.PATA_ADMIN_SESSION_SECRET;else process.env.PATA_ADMIN_SESSION_SECRET=secret})
 const call=setup()
 assert.equal((await call(null,true,false)).status,401)
 assert.equal((await call(sample,false,false,false)).status,403)
 for(const d of [{action:'add'},{privacy:false},{adults:0},{email:''},{phone:'x'},{kids:13}])assert.equal((await call({...sample,...d})).status,400)
 const results=await Promise.all([call(sample),call({...sample,phone:'+34 600 000 001'})])
 assert.deepEqual(results.map(r=>r.status).sort(),[200,400])
 assert.deepEqual((await call()).x,{capacity:12,free:9,closed:false,waiting:undefined})
 const b=(await call(null,true)).x.entries[0]
 assert.equal(b.status,'request')
 assert.equal((await call({action:'add',name:'Familia',adults:5,kids:5,revision:1},true)).status,200)
 assert.equal((await call({action:'confirm',id:b.id,revision:2},true)).status,400)
 assert.equal((await call({...sample,phone:'600000002'})).x.waiting,true)
 assert.equal((await call({action:'settings',capacity:8,revision:3},true)).status,400)
 assert.equal((await call({action:'settings',capacity:14,revision:3},true)).status,200)
 assert.equal((await call({action:'confirm',id:b.id,revision:3},true)).status,409)
 assert.equal((await call({action:'confirm',id:b.id,revision:4},true)).status,200)
 assert.equal((await call({action:'cancel',id:b.id,revision:5},true)).status,200)
 assert.equal((await call()).x.free,1)
 await call({action:'settings',capacity:14,paused:true,revision:6},true)
 assert.equal((await call()).x.closed,true)
 Date.now=()=>m.start
 assert.equal((await setup()(sample)).status,400)
})
test('publication copies only public details, is idempotent and isolates live registrations',async t=>{
 const old=Date.now,secret=process.env.PATA_ADMIN_SESSION_SECRET
 Date.now=()=>Date.parse('2026-12-13T10:00Z')
 process.env.PATA_ADMIN_SESSION_SECRET='test'
 t.after(()=>{Date.now=old;if(secret===undefined)delete process.env.PATA_ADMIN_SESSION_SECRET;else process.env.PATA_ADMIN_SESSION_SECRET=secret})
 const {initial}=load('experiencias',require)
 initial.experiences.push({...initial.experiences[0],id:'mexico',title:'Test'})
 initial.sessions.push({...initial.sessions[0],id:'mx-1',experienceId:'mexico',date:'2027-01-16',familyExtra:undefined})
 initial.bookings.push({name:'Private Demo'})
 let rows=new Map()
 const db=()=>async(q,...a)=>{
  if(q[0].includes('experiencias_demo'))return [{revision:3,data:initial}]
  if(q[0].includes('INSERT')){
   if(rows.has(a[0]))return []
   rows.set(a[0],{event_key:a[0],revision:0,data:JSON.parse(a[1])});return [{}]
  }
  if(q[0].includes('SELECT event_key'))return Array.from(rows.values())
  if(q[0].includes('SELECT'))return rows.has(a[0])?[structuredClone(rows.get(a[0]))]:[]
  if(q[0].includes('UPDATE')){
   const row=rows.get(a[1]);if(row.revision!==a[2])return []
   row.revision++;row.data=JSON.parse(a[0]);return [{}]
  }
  throw Error('SQL')
 }
 const mock={db,json:(x,status=200)=>({x,status}),authenticated:req=>req.auth,validOrigin:req=>req.valid,body:req=>req.d}
 const resolve=n=>n==='./navidadDb'?mock:n==='./tallerNavidad'?m:n==='./experiencias'?{initial}:require(n)
 const {publish}=load('tallerPublicacion',resolve),{register}=load('tallerRegistro',resolve)
 const req=(d,auth=false)=>({method:d?'POST':'GET',headers:new Headers(),valid:true,auth,d})
 const open={confirm:true,id:'mx-1',revision:3}
 assert.equal((await publish(req(open))).status,401)
 assert.equal((await publish(req({...open,revision:0},true))).status,409)
 assert.equal((await publish(req({...open,id:'du-1'},true))).status,409)
 const created=await publish(req(open,true))
 assert.equal(created.x.created,true)
 const {id}=created.x
 assert.deepEqual(rows.get(id).data.entries,[])
 assert.equal((await register(req(null),false,'curso-unknown')).status,404)
 assert.equal((await register(req(sample),false,id)).status,400)
 const response=await register(req({...sample,kids:0}),false,id)
 assert.equal(response.x.free,11)
 for(const key of ['entries','hits','recipeUrl','costPerPerson','fixedCost','phone','email','Private Demo'])assert.ok(!JSON.stringify(response.x).includes(key))
 assert.equal((await publish(req(open,true))).x.created,false)
 const roster=await register(req(null,true),true,id)
 assert.equal(roster.x.entries.length,1)
 assert.equal((await register(req({action:'add',name:'Ana',adults:2,kids:0,revision:1},true),true,id)).status,200)
 const list=await publish(req(null,true))
 assert.equal(list.x.list[0].confirmed,2)
 assert.equal(list.x.list[0].requests,1)
 assert.equal(rows.size,1)
})
test('workshop remains ongoing until its end, including summer and midnight in the Canaries',()=>{
 assert.equal(m.phase(undefined,m.start-1),'upcoming')
 assert.equal(m.phase(undefined,m.start),'ongoing')
 assert.equal(m.phase(undefined,m.start+180*60000-1),'ongoing')
 assert.equal(m.phase(undefined,m.start+180*60000),'finished')
 const summer={date:'2027-07-12',time:'23:00',duration:120}
 assert.equal(m.phase(summer,Date.parse('2027-07-12T23:59Z')),'ongoing')
 assert.equal(m.phase(summer,Date.parse('2027-07-13T00:00Z')),'finished')
})
