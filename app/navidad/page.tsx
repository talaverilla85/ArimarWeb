import type {Metadata} from 'next'
import NavidadShop from './NavidadShop'
export const metadata:Metadata={title:'Navidad a tu gusto | AriMar FoodLab',description:'Platos navideños por encargo, 100% sin gluten, para recoger en Playa de Arinaga.',robots:{index:false,follow:true}}
export default function Page(){return <NavidadShop/>}
