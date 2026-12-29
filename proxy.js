import {indexable,publicApi} from './lib/visibility.mjs'
import {traffic} from './lib/traffic.mjs'
import {NextResponse} from 'next/server'

// Preview stays behind Vercel Authentication. Production is opt-in and host restricted.
// Local builds remain usable without hosting credentials.
export function proxy(request){
 const hosted = process.env.RICO_HOSTED || process.env.VERCEL || process.env.VERCEL_ENV || process.env.VERCEL_URL
 const production=process.env.VERCEL_ENV==='production'
 const host=request?.headers.get('host')?.toLowerCase()
 const open=production && process.env.RICO_PUBLIC_BETA==='1' &&
  process.env.SITE_URL==='https://riconotorico.live' && host==='riconotorico.live'
 if(hosted && process.env.VERCEL_ENV !== 'preview' && !open){
  return new NextResponse('Private beta', {status:403,headers:{
   'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'
  }})
 }
 const path=request?.nextUrl?.pathname
 const restricted=/^\/(?:maintenance|api-doc)(?:[/.]|$)/i.test(path) ||
  (/^\/api(?:\/|$)/i.test(path) && path!=='/api/v1/stats' && path!=='/api' && !publicApi(path))
 if(production && restricted){
  return new NextResponse(null,{status:404,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}})
 }
 // Optional local rehearsal only. No endpoint, tracking ID or per-request log.
 if(!hosted&&process.env.RICO_LOCAL_COUNTS==='1'&&request){
  const h=request.headers
  const total=traffic.count(request.nextUrl.pathname,request.method,h.has('rsc')||h.has('next-router-prefetch')||h.get('purpose')==='prefetch'||h.get('sec-purpose')?.includes('prefetch'))
  if(total&&total%100===0)console.info('RICO local totals',traffic.snapshot())
 }
 // Validate IDs before responding to conditional requests, including unknown paths.
 let result = NextResponse.next()
 if(publicApi(path)&&['GET','HEAD'].includes(request.method)){
  const [, , ,kind,id]=path.split('/')
  const ids=kind==='works'?process.env.RICO_WORK_IDS:process.env.RICO_EVENT_IDS
  if(!id||ids?.split(',').includes(id)){
   const tag='W/"'+process.env.NEXT_PUBLIC_RICO_BUILD+'-'+path+'"'
   const match=request.headers.get('if-none-match')?.split(',').some(t=>t.trim()==='*'||t.trim().replace(/^W\//,'')===tag.slice(2))
   if(match)result=new NextResponse(null,{status:304,headers:{
    'Access-Control-Allow-Origin':'*','Access-Control-Expose-Headers':'ETag, Link',
    'Link':'</sources>; rel="describedby"','Cache-Control':'public, max-age=300, s-maxage=3600, stale-while-revalidate=600'
   }})
   result.headers.set('ETag',tag)
  }
 }
 if(!open || !indexable(path))result.headers.set('X-Robots-Tag','noindex, nofollow')
 result.headers.set('Referrer-Policy','no-referrer')
 return result
}
