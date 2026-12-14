import { redirect } from 'next/navigation'
import { siteConfig } from '@/lib/siteConfig'

/** /pedir → recogida directa en Qamarero. */
export default function PedirPage() {
  redirect(siteConfig.pickupUrl)
}

