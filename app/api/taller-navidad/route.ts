import {register} from '@/lib/tallerRegistro'
export const dynamic='force-dynamic'
export function GET(req:Request){return register(req,false)}
export function POST(req:Request){return register(req,false)}
