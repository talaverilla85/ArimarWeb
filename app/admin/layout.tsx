import type {Metadata,Viewport} from 'next'
export const metadata:Metadata={manifest:'/admin/manifest.webmanifest',appleWebApp:{capable:true,title:'AriMar Reservas',statusBarStyle:'default'},icons:{icon:'/admin/app-icon?size=192',apple:'/admin/app-icon?size=180'},robots:{index:false,follow:false,noarchive:true}}
export const viewport:Viewport={themeColor:'#17666D'}
export default function AdminLayout({children}:{children:React.ReactNode}){return <>{children}</>}
