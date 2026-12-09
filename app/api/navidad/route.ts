import {catalog,fail,json} from '@/lib/navidadDb'
export const dynamic='force-dynamic'
export async function GET(){try{return json(await catalog())}catch(e){return fail(e)}}
// No public booking endpoint: WhatsApp requests never write orders or hold stock.
