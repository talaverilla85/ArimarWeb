import {siteConfig as site} from '@/lib/siteConfig'

export function GET(){
 const lines=[
  'BEGIN:VCARD',
  'VERSION:3.0',
  'N:AriMar FoodLab;;;;',
  'FN:AriMar FoodLab',
  'ORG:AriMar FoodLab',
  'TEL;TYPE=WORK,VOICE:+'+site.whatsappPhoneE164,
  'EMAIL;TYPE=WORK:'+site.legal.email,
  'ADR;TYPE=WORK:;;Avda. Polizón 67;Playa de Arinaga;Las Palmas;35118;España',
  'URL:https://'+site.domain+'/hoy',
  'NOTE:Comida para llevar 100 % sin gluten. Talleres y celebraciones.',
  'END:VCARD',''
 ]
 return new Response(lines.join('\r\n'),{headers:{
  'Content-Type':'text/vcard; charset=utf-8',
  'Content-Disposition':'attachment; filename="AriMar-FoodLab.vcf"'
 }})
}
