import {json,appearances} from '@/lib/open-api.mjs'
export const dynamic='force-static'
export const dynamicParams=false
export function generateStaticParams(){return appearances.map(x=>({id:String(x.source_id)}))}
export async function GET(_,context){
 const {id}=await context.params
 const item=appearances.find(x=>String(x.source_id)===id)
 return json(item)
}
