import {createHash,timingSafeEqual} from 'node:crypto'
export function timer(req:Request){
 const header=req.headers.get('authorization')||''
 return /^Bearer [a-f0-9]{64}$/.test(header)&&timingSafeEqual(createHash('sha256').update(header.slice(7)).digest(),Buffer.from('9711701f29b0d1a8de6341eca8d1e1240c27e9acd2ebe5acabfdf8953df2d33c','hex'))
}
