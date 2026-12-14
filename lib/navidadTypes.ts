export const categories = [
 {id:'entrantes',name:'Entrantes',desc:'Para compartir y abrir el apetito'},
 {id:'pates',name:'Patés y cremas',desc:'200 g por variedad'},
 {id:'ensaladas',name:'Ensaladas navideñas',desc:'Frescas y especiales'},
 {id:'salsas',name:'Salsas y compota',desc:'250 g por variedad'},
 {id:'principales',name:'Carnes y pescado',desc:'El centro de tu mesa'},
 {id:'asados',name:'Asados completos',desc:'Para compartir'},
 {id:'guarniciones',name:'Guarniciones',desc:'Acompaña a tu manera'},
 {id:'postres',name:'Postres',desc:'Un toque dulce para terminar'},
] as const
export type Category=typeof categories[number]['id']
export type Product={id:string;category:Category;name:string;description:string;unit:string;servings:string;allergens:string;price_cents:number|null;image:string;video:string;active:boolean;visible:boolean;portions_min:number|null;portions_max:number|null;booking_kind:'cart'|'pata';archived:boolean;sort_order:number;available?:number}
export type Day={date:string;open:boolean;quote_visible:boolean;slots:string[];slot_limit:number;cutoff:string;availableSlots?:string[]}
export type Stock={date:string;product_id:string;capacity:number;used:number}
export type Item={id:string;qty:number;priceCents:number}
export type OrderItem={product_id:string;name:string;unit:string;quantity:number;price_cents:number}
export type Order={id:string;reference:string;date:string;slot:string;name:string;phone:string;email:string;notes:string;status:string;payment:string;total_cents:number;source:string;created_at:string;expires_at:string;expired:boolean;items:OrderItem[]}
export type Catalog={enabled:boolean;days:Day[];products:Product[];slots:string[]}
export type AdminData={enabled:boolean;days:Day[];products:Product[];stock:Stock[];orders:Order[]}
export const money=(cents:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(cents/100)
export const dateLabel=(date:string)=>new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'))
export const statusLabel:Record<string,string>={PENDING:'Pendiente de confirmar',CONFIRMED:'Confirmado',READY:'Preparado',COLLECTED:'Recogido',CANCELLED:'Cancelado',EXPIRED:'Caducado'}
export const paymentLabel:Record<string,string>={PENDING:'Pendiente de cobro',CASH:'Efectivo',CARD:'Tarjeta',TRANSFER:'Transferencia',MONEI:'MONEI'}

