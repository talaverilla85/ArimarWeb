const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),ts=require('typescript')
function load(name,requireFn){const source=fs.readFileSync(path.join(__dirname,'../lib/'+name+'.ts'),'utf8');const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const ex={};new Function('exports','require',js)(ex,requireFn);return ex}
const m=load('experiencias',require),{change}=load('experienciasLogic',n=>n==='./experiencias'?m:require(n))
const realNow=Date.now
Date.now=()=>Date.parse('2026-12-13T10:00:00Z')
test.after(()=>{Date.now=realNow})
const init=()=>{
 const state=structuredClone(m.initial)
 const individual={...state.sessions[0],familyExtra:undefined,price:4500,experienceId:'mexico'}
 state.experiences.push(...['mexico','tapas'].map(id=>({...state.experiences[0],id,title:id})))
 state.sessions=[
  {...individual,id:'mx-1',date:'2027-01-16'},
  {...individual,id:'mx-2',date:'2027-01-17',status:'draft'},
  ...state.sessions,
  {...individual,id:'ta-1',date:'2027-02-06',experienceId:'tapas'}
 ]
 return state
}
test('starting or restoring the demo leaves only the December 17 family workshop',()=>{
 for(const s of [m.initial,change(init(),{action:'reset',confirm:'RESTABLECER DEMO'})]){
  assert.deepEqual(s.experiences.map(e=>e.id),['dulces'])
  assert.deepEqual(s.sessions.map(c=>[c.id,c.date]),[['du-1','2026-12-17']])
  assert.equal(s.bookings.length,0)
 }
})
const book=(s,phone,people=1,sessionId='mx-1',now=Date.now())=>change(s,{action:'book',sessionId,people,name:'Prueba '+phone,phone,email:'demo@example.org',marketing:false,referral:'demo'},now)
test('capacity includes actual participants, overflow waits without charging',()=>{let s=book(init(),'600000001',12);assert.equal(s.bookings[0].status,'pending');s=book(s,'600000002',1);assert.equal(s.bookings[1].status,'waitlist');assert.equal(m.available(s,s.sessions[0]),0);assert.throws(()=>book(s,'600000001',1),/Ya hay/)})
test('unpaid hold expires, releases capacity; moves to waiting on next action',()=>{const now=Date.now();let s=book(init(),'600000001',12,'mx-1',now-86400001);s=book(s,'600000002',1,'mx-1',now);assert.equal(s.bookings[0].status,'waitlist');assert.equal(s.bookings[1].status,'pending')})
test('only manually verified simulated payment confirms, review after attendance and finish is single-use',()=>{let s=book(init(),'600000001',2);const id=s.bookings[0].id;assert.throws(()=>change(s,{action:'booking',id,status:'confirmed'}),/pago/);s=change(s,{action:'booking',id,status:'confirmed',paid:true});s=change(s,{action:'booking',id,status:'attended'});const token=s.bookings[0].token;const review={action:'review',token,scores:[2,4,5,4,3],comment:'Prueba',suggestion:'Privado',interest:'México',consent:true};assert.throws(()=>change(s,review),/Finaliza/);s=change(s,{...s.sessions[0],action:'session',status:'finished'});s=change(s,review);assert.equal(s.reviews[0].public,true);assert.equal(s.reviews[0].rating,2);assert.equal(s.bookings[0].token,'');assert.throws(()=>change(s,review),/no válido/);s=change(s,{action:'reviewVisibility',id:s.reviews[0].id,visible:false});assert.equal(s.reviews[0].public,false)})
test('new dates are offered without losing initial place, acceptance moves party atomically',()=>{let s=book(init(),'600000001',3);const id=s.bookings[0].id;s=change(s,{action:'booking',id,status:'confirmed',paid:true});s=change(s,{...s.sessions[1],action:'session',status:'open'});s=change(s,{action:'offer',id,target:'mx-2'});assert.equal(s.bookings[0].sessionId,'mx-1');s=change(s,{action:'accept',id,accept:true});assert.equal(s.bookings[0].sessionId,'mx-2');assert.equal(s.bookings[0].status,'confirmed');assert.equal(m.occupied(s,'mx-1'),0);assert.equal(m.occupied(s,'mx-2'),3)})
test('cannot lower capacity under occupied seats',()=>{const s=book(init(),'600000001',8);assert.throws(()=>change(s,{...s.sessions[0],action:'session',capacity:7}),/aforo/)})
test('waiting list can accept new date and obtain pending hold',()=>{let s=book(init(),'600000001',12);s=book(s,'600000002',2);const id=s.bookings[1].id;s=change(s,{...s.sessions[1],action:'session',status:'open'});s=change(s,{action:'offer',id,target:'mx-2'});s=change(s,{action:'accept',id,accept:true});assert.equal(s.bookings[1].status,'pending');assert.equal(s.bookings[1].sessionId,'mx-2');assert.equal(m.occupied(s,'mx-2'),2)})
test('private review remains private unless authorized',()=>{let s=book(init(),'600000001');const id=s.bookings[0].id;s=change(s,{action:'booking',id,status:'confirmed',paid:true});s=change(s,{action:'booking',id,status:'attended'});s=change(s,{...s.sessions[0],action:'session',status:'finished'});s=change(s,{action:'review',token:s.bookings[0].token,scores:[5,5,5,5,5],comment:'Test',suggestion:'Private',interest:'',consent:false});assert.equal(s.reviews[0].public,false)})

test('family tariff counts attendees, not family units; extra child is 25 euros',()=>{let s=init();const c=s.sessions.find(x=>x.id==='du-1');s=change(s,{action:'book',sessionId:c.id,name:'Familia demo',phone:'600000004',email:'demo@example.org',people:3,familyUnits:1,extraChildren:1});const b=s.bookings[0];assert.equal(b.people,3);assert.equal(m.bookingTotal(b),8500);assert.equal(m.available(s,c),9);assert.equal(b.familyUnits,1)})

test('cover skips past, draft, hidden and full dates including the last single family seat',()=>{
 let s=init()
 assert.equal(m.agenda(s).featured.id,'du-1')
 s=change(s,{action:'book',sessionId:'du-1',name:'Demo',phone:'600000004',email:'demo@example.org',familyUnits:5,extraChildren:1})
 assert.equal(m.agenda(s).featured.id,'mx-1')
 s=book(s,'600000001',12)
 assert.equal(m.agenda(s).featured.id,'ta-1')
 s.experiences.find(e=>e.id==='tapas').active=false
 assert.equal(m.agenda(s).featured,undefined)
 assert.equal(m.agenda(s).sessions.length,2)
 assert.equal(m.agenda(s,Date.parse('2027-01-16T18:00Z')).sessions.length,0)
 assert.throws(()=>book(s,'600000003',1,'mx-1',Date.parse('2027-01-16T18:00Z')),/abierta/)
 assert.equal(m.upcoming({...s.sessions[0],date:'2027-07-01'},Date.parse('2027-07-01T17:00Z')),false)
})
test('offer batch stays within capacity, does not split groups or confirm before acceptance',()=>{
 let s=book(init(),'600000001',12)
 for(const [phone,n] of [['600000002',2],['600000003',3],['600000004',1]])s=book(s,phone,n)
 s=change(s,{...s.sessions[1],action:'session',status:'open',capacity:4})
 const invite={action:'inviteWaiting',source:'mx-1',target:'mx-2'}
 s=change(s,invite)
 assert.deepEqual(s.bookings.map(b=>b.offer),['','mx-2','',''])
 assert.equal(m.occupied(s,'mx-2'),0)
 assert.throws(()=>change(s,invite),/grupos/)
 s=change(s,{action:'accept',id:s.bookings[1].id,accept:true})
 assert.equal(m.occupied(s,'mx-2'),2)
 assert.equal(m.waiting(s,'mx-1'),4)
})
test('wait-only form never creates a paid hold if a seat becomes free',()=>{
 const s=change(init(),{action:'book',sessionId:'mx-1',name:'Test',phone:'600000001',email:'demo@example.org',people:1,waitOnly:true})
 assert.equal(s.bookings[0].status,'waitlist')
 assert.equal(m.occupied(s,'mx-1'),0)
})
const signup=(data={})=>({action:'book',sessionId:'mx-1',people:1,name:'Prueba',phone:'600000015',email:'persona@example.org',...data})
test('mandatory email, automatic payment mail and one-time confirmation',()=>{
 for(const email of ['','sin-formato',undefined])assert.throws(()=>change(init(),signup({email})))
 let s=change(init(),signup())
 assert.equal(s.mail.length,1)
 const token=s.mail[0].payToken
 assert.ok(token)
 s=change(s,{action:'simulatePayment',token})
 assert.equal(s.mail.length,2)
 assert.match(s.mail[1].subject,/Pago recibido/)
 assert.equal(s.bookings[0].status,'confirmed')
 assert.throws(()=>change(s,{action:'simulatePayment',token}))
})
test('waitlist has no payment link, cancelled or expired reservations cannot pay',()=>{
 const waiting=change(init(),signup({waitOnly:true}))
 assert.equal(waiting.mail[0].payToken,undefined)
 const s=change(init(),signup()),pay={action:'simulatePayment',token:s.mail[0].payToken}
 assert.throws(()=>change(s,pay,Date.now()+86400001))
 assert.throws(()=>change(change(s,{action:'booking',id:s.bookings[0].id,status:'cancelled'}),pay))
})
test('late arrival correction preserves payment and capacity, invalidates stale review link',()=>{
 let s=change(init(),signup({whatsapp:true}))
 const id=s.bookings[0].id
 const mark=status=>s=change(s,{action:'booking',id,status,paid:true})
 mark('confirmed');mark('absent')
 assert.equal(m.audience(s,'attended','').length,0)
 mark('attended')
 assert.equal(m.audience(s,'attended','mexico').length,1)
 const first=s.bookings[0].token
 assert.ok(first)
 mark('absent');assert.equal(s.bookings[0].token,'')
 mark('attended');assert.notEqual(s.bookings[0].token,first)
 assert.equal(s.mail.length,2)
 assert.equal(m.occupied(s,'mx-1'),1)
})
test('WhatsApp needs specific consent, deduplicates and removes subscription across courses',()=>{
 let s=change(init(),signup({marketing:true}))
 assert.equal(m.audience(s,'all','').length,0)
 s=change(s,signup({phone:'600000011',whatsapp:true}))
 s=change(s,signup({phone:'+34 600 000 011',whatsapp:true,sessionId:'ta-1'}))
 const campaign={action:'campaign',course:'',segment:'all',message:'Nuevo taller'}
 s=change(s,campaign)
 assert.equal(s.campaigns[0].count,1)
 assert.match(s.campaigns[0].text,/BAJA/)
 s=change(s,{action:'unsubscribe',id:s.bookings[2].id})
 assert.equal(m.audience(s,'all','').length,0)
 assert.equal(s.bookings[1].whatsappAt,undefined)
 assert.equal(s.bookings[1].status,'pending')
 assert.throws(()=>change(s,campaign))
})
function paidBooking(){
 const s=change(init(),signup())
 return change(s,{action:'simulatePayment',token:s.mail[0].payToken})
}
test('morning before in Canary Islands, only one reminder per confirmed reservation',()=>{
 const s=paidBooking(),now=Date.parse('2027-01-15T09:00Z')
 assert.equal(m.scheduledReminders(s)[0].day,'2027-01-15')
 assert.equal(m.prepareReminders(s,now-1),0)
 assert.equal(m.prepareReminders(s,now),1)
 assert.equal(m.prepareReminders(s,now+60000),0)
 const mail=s.mail.at(-1)
 assert.match(mail.subject,/Mañana cocinamos/)
 assert.match(mail.body,/18:00/)
 assert.match(mail.body,/Polizón 67/)
 assert.equal(m.scheduledReminders(s,now).length,0)
})
test('no reminder for unpaid, waitlisted, cancelled or past events',()=>{
 const now=Date.parse('2027-01-15T10:00Z')
 for(const waitOnly of [true,false])assert.equal(m.prepareReminders(change(init(),signup({waitOnly})),now),0)
 const s=paidBooking()
 assert.equal(m.prepareReminders(change(s,{action:'booking',id:s.bookings[0].id,status:'cancelled'}),now),0)
 assert.equal(m.prepareReminders(s,now+86400000),0)
})
test('rescheduling uses the new date and Canary summer midnight',()=>{
 const s=paidBooking()
 s.sessions[0].date='2027-07-12'
 assert.equal(m.prepareReminders(s,Date.parse('2027-01-15T09:00Z')),0)
 assert.equal(m.prepareReminders(s,Date.parse('2027-07-11T23:10Z')),0)
 assert.equal(m.prepareReminders(s,Date.parse('2027-07-11T09:00Z')),1)
})
test('payment after morning run generates the reminder on confirmation',()=>{
 const now=Date.parse('2027-01-15T16:30Z')
 const s=change(init(),signup(),now)
 const paid=change(s,{action:'simulatePayment',token:s.mail[0].payToken},now)
 assert.equal(paid.mail.length,3)
 assert.ok(paid.mail[2].reminderKey)
})
test('eight distinct reminders before recycling, including out-of-order bookings',()=>{
 const s=paidBooking(),b=s.bookings[0],c=s.sessions[0]
 for(let i=1;i<=8;i++){
  const id='extra'+i
  s.sessions.push({...c,id,date:'2027-01-'+(16+i)})
  s.bookings.unshift({...b,id,sessionId:id,email:b.email.toUpperCase()})
 }
 const scheduled=m.scheduledReminders(s)
 assert.equal(new Set(scheduled.slice(0,8).map(x=>x.mail.subject)).size,8)
 assert.equal(scheduled[0].mail.reminderVersion,scheduled[8].mail.reminderVersion)
 for(const x of scheduled){
  assert.equal(m.prepareReminders(s,Date.parse(x.day+'T10:00Z')),1)
  assert.equal(s.mail.at(-1).body,x.mail.body)
 }
})
test('legacy mail counts as first version and returning greeting requires matching attendance',()=>{
 const s=paidBooking(),b=s.bookings[0]
 const previous={...b,id:'earlier',sessionId:'du-1',status:'absent'}
 s.bookings.push(previous)
 s.mail.push({bookingId:previous.id,reminderKey:'legacy'})
 const preview=()=>m.scheduledReminders(s)[0].mail
 assert.equal(preview().reminderVersion,'cuchara')
 assert.ok(preview().body.includes(m.reminderVersions[1].intro))
 previous.status='attended'
 assert.ok(preview().body.includes(m.reminderVersions[1].back))
 previous.name='Otra persona'
 assert.ok(preview().body.includes(m.reminderVersions[0].intro))
 previous.email='different@example.org'
 assert.equal(preview().reminderVersion,'delantal')
})
test('return greetings and version rotation need a matching inbox and unambiguous name',()=>{
 const s=paidBooking(),b=s.bookings[0]
 const prior={...b,id:'earlier',sessionId:'du-1',status:'attended',email:'  '+b.email.toUpperCase()+'  '}
 s.bookings.push(prior)
 s.mail.push({bookingId:prior.id,reminderKey:'earlier'})
 function check(current,previous,match){
  b.name=current;prior.name=previous
  const mail=m.scheduledReminders(s)[0].mail
  const v=m.reminderVersions[match?1:0]
  assert.equal(mail.reminderVersion,v.id)
  assert.ok(mail.body.includes(match?v.back:v.intro))
 }
 check('Ana','Ana García',true)
 check(' ANA   GARCÍA López ','Ana Garcia',true)
 check('Jose Luis','José-Luis Pérez',true)
 check('Ana','Anabel',false)
 check('María García','Ana García',false)
 check('Ana Ruiz','Ana García',false)
 check('Ana Peña','Ana Pena',false)
 check('A','Ana García',false)
 const email=prior.email
 prior.email='other@example.org'
 check('Ana','Ana',false)
 prior.email=email
 s.bookings.push({...prior,id:'third',name:'Ana Ruiz'})
 check('Ana','Ana García',false)
 check('Ana García','Ana',false)
 check('Ana García','Ana García',true)
})
