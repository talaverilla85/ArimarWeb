import type {Metadata} from 'next'
import NavidadShop from './NavidadShop'
export const metadata:Metadata={title:'Navidad a tu gusto | AriMar FoodLab',description:'Confecciona tu menú navideño 100% sin gluten, calcula el precio y envíalo a AriMar por WhatsApp. Recogida en Playa de Arinaga.',robots:{index:false,follow:true}}
export default function Page(){return <NavidadShop/>}
