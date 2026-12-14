import {getGoogleReviews} from '@/lib/googleReviews'
import s from './hoy.module.css'

export default async function Rating({reviews}:{reviews:ReturnType<typeof getGoogleReviews>}){
 const data=await reviews
 if(!data||!data.userRatingCount||!(data.rating>0&&data.rating<=5))return null
 const rating=data.rating.toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1})
 return <a className={s.rating} href="#google-reviews-heading">
  <span aria-hidden="true">★</span> <strong>{rating}/5</strong>
  <span>{data.userRatingCount.toLocaleString('es-ES')} {data.userRatingCount===1?'valoración':'valoraciones'} en Google</span>
 </a>
}
