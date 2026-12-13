import Taller from './Taller'
const title='Dulces navideños en familia | AriMar'
const description='17 de diciembre · 18:00–21:00 · Playa de Arinaga. Taller en familia 100 % sin gluten. Solicita tu plaza.'
export const metadata={title,description,robots:{index:false,follow:false},openGraph:{title,description,url:'https://arimarfoodlab.es/taller-navidad',images:['https://arimarfoodlab.es/images/experiencias/navidad.jpg']}}
export default function Page(){return <Taller/>}
