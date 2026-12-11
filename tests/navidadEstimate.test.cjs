const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const ts=require('typescript')
const filename=path.join(__dirname,'../lib/navidadEstimate.ts')
const compiled=ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText
const exportsObject={}
new Function('exports',compiled)(exportsObject)
const {estimateMenu}=exportsObject
const item=(category,unit,quantity=1,min=1,max=min,booking_kind='cart')=>({product:{category,unit,portions_min:min,portions_max:max,booking_kind},quantity})
test('only starters count toward each completed 500 g',()=>{
 const e=estimateMenu([item('entrantes','300 g',2),item('entrantes','250 g'),item('pates','200 g',5),item('guarniciones','1 kg',1.5)])
 assert.equal(e.extraGrams,850);assert.equal(e.extras,1);assert.deepEqual(e.base,{min:1,max:1})
})
test('pates, sides and sauces do not increase diners even in large quantities',()=>{
 const included=[item('entrantes','300 g',2),item('principales','400 g',3,2),item('ensaladas','Racion',1,1,2)]
 const excluded=[item('pates','200 g',12,4,5),item('guarniciones','1 kg',1.5),item('salsas','250 g',5,9)]
 const e=estimateMenu([...included,...excluded])
 assert.equal(e.extraGrams,600);assert.equal(e.extras,1);assert.equal(e.salads,1);assert.deepEqual(e.base,{min:8,max:8})
 assert.deepEqual(e.base,estimateMenu(included).base)
 assert.deepEqual(estimateMenu(excluded).base,{min:0,max:0})
 assert.equal(estimateMenu(excluded).extraGrams,0)
})
test('less than 500 g of starters does not add another diner; salad counts once',()=>{
 assert.deepEqual(estimateMenu([item('entrantes','300 g'),item('pates','200 g')]).base,{min:0,max:0})
 assert.deepEqual(estimateMenu([item('entrantes','250 g',2)]).base,{min:1,max:1})
 assert.deepEqual(estimateMenu([item('ensaladas','500 g',2,2,3)]).base,{min:2,max:2})
})
test('variable main portion counts and whole roast are preserved',()=>{
 const e=estimateMenu([item('asados','7.5 kg',1,20,25,'pata'),item('principales','Pieza',2,1,2),item('guarniciones','1 kg',0.5)])
 assert.equal(e.hasPata,true);assert.deepEqual(e.base,{min:22,max:29})
})
test('sauces alone never add diners',()=>assert.deepEqual(estimateMenu([item('salsas','250 g',12,4,5)]).base,{min:0,max:0}))
