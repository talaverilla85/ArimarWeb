export type Experience={id:string,title:string,theme:string,subtitle:string,description:string,menu:string[],image:string,duration:number,recipeUrl:string,active:boolean}
export type Session={id:string,experienceId:string,date:string,time:string,capacity:number,price:number,familyExtra?:number,status:'draft'|'open'|'finished'|'cancelled',costPerPerson:number,fixedCost:number}
export type Booking={id:string,sessionId:string,name:string,phone:string,email:string,people:number,price:number,total?:number,familyUnits?:number,extraChildren?:number,status:'pending'|'confirmed'|'waitlist'|'attended'|'absent'|'cancelled',created:string,expires:string,marketing:boolean,offer:string,token:string,referral:string}
export type Review={id:string,bookingId:string,experienceId:string,name:string,rating:number,scores:number[],comment:string,suggestion:string,interest:string,public:boolean,created:string}
export type Gallery={id:string,image:string,caption:string}
export type State={experiences:Experience[],sessions:Session[],bookings:Booking[],reviews:Review[],gallery:Gallery[]}
export const photo=(name:string)=>'/images/experiencias/'+name+'.jpg'
export const initial:State={
 experiences:[
 {id:'mexico',title:'México, a fuego lento',theme:'Sabores del mundo',subtitle:'Maíz, lima, chile y mucho sabor.',description:'Una escapada gastronómica sin salir de Arinaga. Preparamos cinco elaboraciones naturalmente sin gluten, compartimos la mesa y descubrimos el equilibrio entre picante, acidez y frescura.',menu:['Tortillas de maíz hechas a mano','Tacos de cochinita pibil','Guacamole con totopos','Salsa tatemada de tomate y chile','Arroz con leche y canela'],image:photo('mexico'),duration:180,recipeUrl:'',active:true},
 {id:'dulces',title:'Dulces navideños en familia',theme:'Pequeños chefs',subtitle:'Pequeñas manos, grandes recuerdos.',description:'Una tarde para amasar, decorar y compartir. Prepararemos dulces sin gluten y disfrutaremos de chocolate caliente. Propuesta de muestra, no convocatoria real.',menu:['Galletas de mantequilla decoradas','Mazapán artesanal','Polvorones de gofio de millo'],image:photo('navidad'),duration:180,recipeUrl:'',active:true},
 {id:'tapas',title:'Cinco bocados, mil historias',theme:'Tapas gourmet',subtitle:'Cocinar, emplatar y sorprender.',description:'Descubre técnicas sencillas para preparar una mesa de tapas con personalidad. Una propuesta para disfrutar juntos y llevar nuevas ideas a casa.',menu:['Papas arrugadas con mojo','Ensalada fresca de aguacate','Crema de calabaza y millo','Brochetas de pollo','Mousse de limón'],image:'/images/cocina-emplatado.webp',duration:150,recipeUrl:'',active:true}
 ],
 sessions:[
 {id:'mx-1',experienceId:'mexico',date:'2027-01-16',time:'18:00',capacity:12,price:4500,status:'open',costPerPerson:1000,fixedCost:5000},
 {id:'mx-2',experienceId:'mexico',date:'2027-01-17',time:'18:00',capacity:12,price:4500,status:'draft',costPerPerson:1000,fixedCost:5000},
 {id:'du-1',experienceId:'dulces',date:'2026-12-17',time:'18:00',capacity:12,price:6000,familyExtra:2500,status:'open',costPerPerson:800,fixedCost:3000},
 {id:'ta-1',experienceId:'tapas',date:'2027-02-06',time:'18:00',capacity:12,price:4500,status:'open',costPerPerson:1000,fixedCost:5000}],
 bookings:[],reviews:[],gallery:[{id:'g1',image:photo('hero'),caption:'Manos a la masa'},{id:'g2',image:photo('manos'),caption:'El detalle importa'},{id:'g3',image:photo('tacos'),caption:'Sabores para compartir'},{id:'g4',image:'/images/cocina-emplatado.webp',caption:'Nuestra cocina'}]
}
export const money=(c:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(c/100)
export const dateLabel=(date:string)=>new Intl.DateTimeFormat('es-ES',{day:'numeric',month:'long',weekday:'short',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'))
export const occupied=(s:State,id:string,now=Date.now())=>s.bookings.filter(b=>b.sessionId===id&&(['confirmed','attended','absent'].includes(b.status)||(b.status==='pending'&&Date.parse(b.expires)>now))).reduce((n,b)=>n+b.people,0)
export const waiting=(s:State,id:string)=>s.bookings.filter(b=>b.sessionId===id&&b.status==='waitlist').reduce((n,b)=>n+b.people,0)
export const statuses:Record<Booking['status'],string>={pending:'Pendiente de pago',confirmed:'Confirmada',waitlist:'Lista de espera',attended:'Asistió',absent:'No asistió',cancelled:'Cancelada'}
export const available=(s:State,c:Session)=>Math.max(0,c.capacity-occupied(s,c.id))
export const family=(c:Session)=>typeof c.familyExtra==='number'
export const tariff=(c:Session)=>family(c)?'/ adulto + niño':'/ persona'
export const quote=(c:Session,units:number,children=0)=>units*c.price+(family(c)?children*(c.familyExtra||0):0)
export const bookingTotal=(b:Booking)=>b.total??b.people*b.price
export const samplePhone='600000000'
export function wa(phone:string,message:string){let p=phone.replace(/\D/g,'');if(p.length===9)p='34'+p;return 'https://wa.me/'+p+'?text='+encodeURIComponent(message)}
