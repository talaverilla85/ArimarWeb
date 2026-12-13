const test=require('node:test'), assert=require('node:assert/strict')
const ts=require('typescript'),fs=require('fs')
const api={}
new Function('exports',ts.transpileModule(fs.readFileSync('lib/avisosWeb.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText)(api)
const notice={label:'Taller',href:'/experiencias',from:'2026-07-01T10:00',until:'2026-07-01T11:00'}
const plan={automatic:true,notices:[notice]}
test('Canarias en verano e invierno',()=>{
 assert.equal(api.canaryTime(Date.parse('2026-07-01T09:00Z')),notice.from)
 assert.equal(api.canaryTime(Date.parse('2026-12-01T09:00Z')),'2026-12-01T09:00')
})
test('solo publica el aviso vigente y omite la configuración',()=>{
 const at=t=>api.scheduledBanner(api.validatePlan(plan),Date.parse('2026-07-01T'+t+'Z'))
 assert.equal(at('08:59'),null)
 assert.deepEqual(at('09:00'),{label:'Taller',href:'/experiencias'})
 assert.equal(at('10:00'),null)
})
test('rechaza destinos externos, fechas imposibles y solapamientos',()=>{
 for(const patch of [{href:'https://example.com'},{from:'2026-02-31T12:00'},{until:notice.from}])
 assert.throws(()=>api.validatePlan({...plan,notices:[{...notice,...patch}]}))
 assert.throws(()=>api.validatePlan({...plan,notices:[notice,notice]}))
})
