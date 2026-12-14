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
const fillet=q=>{
 const line=item('principales','400 g aprox.',q,1,2)
 line.product.name='Solomillo de cerdo'
 return line
}
const sides=[item('entrantes','250 g',2),item('pates','200 g',3),item('ensaladas','Ración',2),item('guarniciones','1 kg',1.5),item('postres','Ración',9)]
test('Solomillo para uno o dos con o sin acompañamientos y salsas',()=>{
 const menu=[fillet(5),...sides]
 for(const lines of [[fillet(5)],menu,[...menu,item('salsas','250 g',20)]]){
  assert.deepEqual(estimateMenu(lines).base,{min:5,max:10})
 }
 assert.equal(Math.round(11550/estimateMenu(menu).base.max),1155)
})
test('Los complementos solos no estiman comensales',()=>{
 assert.deepEqual(estimateMenu([...sides,item('salsas','250 g',8)]).base,{min:0,max:0})
})
test('Mantiene raciones de otros platos y suma el solomillo una sola vez',()=>{
 assert.deepEqual(estimateMenu([fillet(1)]).base,{min:1,max:2})
 assert.deepEqual(estimateMenu([fillet(2),fillet(3),item('principales','600–700 g',2,2)]).base,{min:9,max:14})
})
test('variable main portion counts and whole roast are preserved',()=>{
 const e=estimateMenu([item('asados','7.5 kg',1,20,25,'pata'),item('principales','Pieza',2,1,2),item('guarniciones','1 kg',0.5)])
 assert.equal(e.hasPata,true);assert.deepEqual(e.base,{min:22,max:29})
})
test('sauces alone never add diners',()=>assert.deepEqual(estimateMenu([item('salsas','250 g',12,4,5)]).base,{min:0,max:0}))

