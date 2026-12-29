import {json,works,performances} from '@/lib/open-api.mjs'
export const dynamic='force-static'
export const dynamicParams=false
export function generateStaticParams(){return works.map(x=>({id:String(x.id)}))}
export async function GET(_,context){
 const {id}=await context.params
 const item=works.find(x=>String(x.id)===id)
 return json(item&&performances(item.id))
}
