const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),ts=require('typescript')
const filename=path.join(__dirname,'../lib/navidadSeason.ts')
const compiled=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText
const exportsObject={}
new Function('exports',compiled)(exportsObject)
const {canaryDate,isNavidadCampaignOpen,earliestNavidadPickup,isNavidadPickupAllowed}=exportsObject
test('Christmas Eve requires seven calendar days of notice',()=>{
 assert.equal(earliestNavidadPickup('2026-12-17'),'2026-12-24')
 assert.equal(isNavidadPickupAllowed('2026-12-24','2026-12-17'),true)
 assert.equal(isNavidadPickupAllowed('2026-12-24','2026-12-18'),false)
 assert.equal(isNavidadPickupAllowed('2026-12-25','2026-12-18'),true)
})
test('year crossing works, Reyes is last pickup, no selection beyond campaign',()=>{
 assert.equal(earliestNavidadPickup('2026-12-30'),'2027-01-06')
 assert.equal(isNavidadPickupAllowed('2027-01-06','2026-12-30'),true)
 assert.equal(isNavidadPickupAllowed('2027-01-06','2026-12-31'),false)
 assert.equal(isNavidadPickupAllowed('2027-01-07','2026-12-25'),false)
 assert.equal(isNavidadPickupAllowed('2026-12-32','2026-12-09'),false)
 assert.equal(isNavidadPickupAllowed('','2026-12-09'),false)
})
test('campaign stays available on 6 January until midnight Canary Islands',()=>{
 const last=canaryDate(new Date('2027-01-06T23:59:59Z'))
 const after=canaryDate(new Date('2027-01-07T00:00:00Z'))
 assert.equal(last,'2027-01-06');assert.equal(after,'2027-01-07')
 assert.equal(isNavidadCampaignOpen(last),true)
 assert.equal(isNavidadCampaignOpen(after),false)
 assert.equal(isNavidadPickupAllowed('2027-01-14',after),false)
})
