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
  if(record.revision!==args[1])return []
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
