import type { MetadataRoute } from 'next'
import {isNavidadCampaignOpen} from '@/lib/navidadSeason'
export const dynamic='force-dynamic'

const baseUrl = 'https://arimarfoodlab.es'

const senzaGlutineLanguages = {
  'es-ES': `${baseUrl}/sin-gluten-gran-canaria`,
  en: `${baseUrl}/en/gluten-free-gran-canaria`,
  'it-IT': `${baseUrl}/it/senza-glutine-gran-canaria`,
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${baseUrl}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/encargos`, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/experiencias`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/hoy`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/carta`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/sin-gluten-gran-canaria`, changeFrequency: 'weekly', priority: 0.95, alternates: { languages: senzaGlutineLanguages } },
    { url: `${baseUrl}/en/gluten-free-gran-canaria`, changeFrequency: 'weekly', priority: 0.9, alternates: { languages: senzaGlutineLanguages } },
    { url: `${baseUrl}/it/senza-glutine-gran-canaria`, changeFrequency: 'weekly', priority: 0.9, alternates: { languages: senzaGlutineLanguages } },
    { url: `${baseUrl}/freiduria-sin-gluten-gran-canaria`, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/croquetas-sin-gluten-gran-canaria`, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/comida-para-llevar-sin-gluten-gran-canaria`, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/comida-sin-gluten-playa-de-arinaga`, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/pollos-asados-arinaga`, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${baseUrl}/pata-asada-gran-canaria`, changeFrequency: 'weekly', priority: 0.95 },
    ...(isNavidadCampaignOpen()?[{ url: 'https://arimarfoodlab.es/navidad', changeFrequency: 'daily' as const, priority: 0.9 }]:[]),
    { url: `${baseUrl}/nuestra-cocina`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${baseUrl}/valores`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/contacto`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/preguntas-frecuentes`, changeFrequency: 'monthly', priority: 0.65 },
    { url: `${baseUrl}/legal/aviso-legal`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/legal/privacidad`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/legal/cookies`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/legal/pedidos-reembolsos`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/legal/entrega-recogida`, changeFrequency: 'yearly', priority: 0.3 },
  ]
}

