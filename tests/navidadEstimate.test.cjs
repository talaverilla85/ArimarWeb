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
const pictured=[item('entrantes','300 g',1,1,2),item('pates','200 g',1,4,5),item('pates','200 g',1,4,5)]
test('700g of starters and pates adds one diner, rather than tasting portions',()=>{
 const e=estimateMenu(pictured)
 assert.equal(e.extraGrams,700);assert.equal(e.extras,1);assert.deepEqual(e.base,{min:1,max:1})
})
test('all extra categories pool weights with fractional kilograms of sides',()=>{
 const e=estimateMenu([...pictured,item('guarniciones','1 kg',1.5),item('principales','400 g',3,2),item('ensaladas','Racion',1,1,2),item('salsas','250 g',5,9)])
 assert.equal(e.extraGrams,2200);assert.equal(e.extras,4);assert.equal(e.salads,1);assert.deepEqual(e.base,{min:11,max:11})
})
test('less than 500 g does not add another diner; salad counts once regardless of weight or servings',()=>{
 assert.deepEqual(estimateMenu([item('pates','200 g',2,4,5)]).base,{min:0,max:0})
 assert.deepEqual(estimateMenu([item('entrantes','300 g'),item('pates','200 g')]).base,{min:1,max:1})
 assert.deepEqual(estimateMenu([item('ensaladas','500 g',2,2,3)]).base,{min:2,max:2})
})
test('variable main portion counts and whole roast are preserved',()=>{
 const e=estimateMenu([item('asados','7.5 kg',1,20,25,'pata'),item('principales','Pieza',2,1,2),item('guarniciones','1 kg',0.5)])
 assert.equal(e.hasPata,true);assert.deepEqual(e.base,{min:23,max:30})
})
test('sauces alone never add diners',()=>assert.deepEqual(estimateMenu([item('salsas','250 g',12,4,5)]).base,{min:0,max:0}))
