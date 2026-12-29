import {assembleStats} from '@/lib/data'
import {queryUser,CACHE_SECONDS} from '@/lib/eventernote'
import {validUser} from '@/lib/query.mjs'
export const dynamic='force-dynamic'
export const maxDuration=60
function reply(body,status=200,headers={}){
 return Response.json(body,{status,headers:{Link:'</sources>; rel="describedby"','Cache-Control':'private, no-store',...headers}})
}
export async function GET(request){
 return stats(new URL(request.url).searchParams.get('userId'))
}
export async function POST(request){
 if(request.headers.get('content-type')!=='application/json')return reply({title:'JSON required'},415)
 const body=await request.json().catch(()=>null)
 return stats(typeof body?.userId==='string'?body.userId:'')
}
async function stats(userId){
 if(!validUser(userId))return reply({title:'Invalid userId'},400)
 try{
  const {activities,rowsRead,partial,remoteEventCount}=await queryUser(userId)
  return reply({rowsRead,partial,remoteEventCount,...assembleStats(activities),cacheSeconds:partial?0:CACHE_SECONDS})
 }catch(e){
  if(e.retry)return reply({title:'Please wait'},429,{'Retry-After':String(e.retry)})
  return reply({title:'Upstream unavailable'},502)
 }
}
