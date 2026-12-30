// Fixed counters only. No raw request or arbitrary key enters the aggregate.
const api=new Map([['/api/openapi.json','schema'],['/api/v1/appearances','appearances'],['/api/v1/stats','stats'],['/api/v1/works','works']])
const pages=new Set(['/','/ranking','/wiki','/sources','/works','/appearances','/stats','/api-doc'])
export function counter(){
 const sums={pages:0,works:0,appearances:0,stats:0,schema:0}
 return {
  count(path,method,prefetch){
   if(method!=='GET'||prefetch)return
   const key=api.get(path)||(pages.has(path)||/^\/(works|appearances)\/(?:\d+|valencia-[12]|fc-20270214-[12]|paper-\d{8})$/.test(path)?'pages':null)
   if(key){
    sums[key]++
    return Object.values(sums).reduce((a,b)=>a+b,0)
   }
  },
  snapshot:()=>({...sums})
 }
}
export const traffic=counter()
