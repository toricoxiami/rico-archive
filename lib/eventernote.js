import {reserve} from './eventernote-limit.js'
import {INTERVAL,validUser} from './query.mjs'
export const CACHE_SECONDS=3600
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))

export function parsePage(html){
 const count=html.replace(/<[^>]*>/g,' ').match(/参加イベント一覧\s*[(（]\s*([\d,]+)|([\d,]+)\s*件/)
 const total=count?Number((count[1]||count[2]).replaceAll(',','')):null
 const events=[]
 for(const [,block] of html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)){
  // Event cards may link both a poster and a heading. Prefer the visible title.
  const heading=block.match(/<h4\b[^>]*>([\s\S]*?)<\/h4>/i)?.[1]
  const link=(heading||block).match(/href=["'](?:https?:\/\/(?:www\.)?eventernote\.com)?\/events\/(\d+)\/?(?:[?#][^"']*)?["'][^>]*>([\s\S]*?)<\/a>/i)
  if(link)events.push({source_id:link[1],event_date:block.match(/\d{4}-\d{2}-\d{2}/)?.[0]||null,title:link[2].replace(/<[^>]+>/g,'').trim()})
 }
 return {total,events}
}

function displayName(html,userId){
 const title=html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]||''
 const end=title.toLowerCase().lastIndexOf('/'+userId.toLowerCase()+'の参加イベント一覧')
 if(end<1)return userId
 return title.slice(0,end).trim().replace(/&(amp|quot|#39|lt|gt);/g,(_,k)=>({amp:'&',quot:'"','#39':"'",lt:'<',gt:'>'})[k])||userId
}

// Use calendar counts only to locate gaps. Never infer attendance from a count.
function calendar(html,userId){
 const months=new Map()
 const links=/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>\s*([\d,]+)\s*<\/a>/gi
 for(const [,href,count] of html.matchAll(links)){
  const path=href.replace(/&amp;/gi,'&').replace(/^https?:\/\/(?:www\.)?eventernote\.com/i,'')
  const m=path.match(/^\/users\/([\w-]+)\/events\/?\?year=(\d{4})&month=(0?[1-9]|1[0-2])$/)
  if(m&&m[1].toLowerCase()===userId.toLowerCase())
   months.set(m[2]+'-'+m[3].padStart(2,'0'),Number(count.replaceAll(',','')))
 }
 return months
}

async function load(userId,requestDeadline,onRepairFailure){
 let nickname=userId
 const activities=[],seen=new Set(),counts=new Map()
 let remoteEventCount=null,partial=false,rowsRead=0,months=new Map(),requests=0
 const deadline=Math.min(Date.now()+45000,requestDeadline)
 async function readPage(params){
  if(requests++)await sleep(1000)
  const remaining=deadline-Date.now()
  if(remaining<1000)throw limited(INTERVAL)
  const url='https://www.eventernote.com/users/'+userId+'/events'+params
  const res=await fetch(url,{headers:{'User-Agent':'RicoArchive/1.0 (non-commercial fan project)','Accept-Language':'ja'},cache:'no-store',signal:AbortSignal.timeout(Math.min(remaining,12000))})
  if(!res.ok){
   if(res.status===429||res.status>=500){
    const retry=res.headers.get('retry-after')
    const seconds=/^\d+$/.test(retry)?Number(retry):Math.ceil((Date.parse(retry)-Date.now())/1000)||60
    throw limited(Math.max(INTERVAL,seconds))
   }
   throw Error('Eventernote HTTP '+res.status)
  }
  const html=await res.text()
  return {html,...parsePage(html)}
 }
 function add(e){
  if(seen.has(e.source_id))return
  seen.add(e.source_id)
  activities.push(e)
  const month=e.event_date?.slice(0,7)
  if(month)counts.set(month,(counts.get(month)||0)+1)
 }
 for(let page=1;page<=20;page++){
  const {html,total,events}=await readPage('?limit=100&page='+page)
  if(page===1){
   remoteEventCount=total
   nickname=displayName(html,userId)
   months=calendar(html,userId)
  }else if(total!==null&&total!==remoteEventCount)partial=true
  const before=activities.length
  rowsRead+=events.length
  for(const e of events)add(e)
  if(!events.length&&total!==0&&!/参加イベント一覧/.test(html))throw Error('Unrecognized event list')
  if(!events.length&&page===1&&total!==0)throw Error('Missing events')
  if(remoteEventCount!==null&&rowsRead>=remoteEventCount)break
  if(before===activities.length){partial=events.length>0||remoteEventCount>rowsRead;break}
  if(page===20)partial=true
 }
 // The global list can repeat rows even inside a single page. Keep the
 // original row counter separate from repair reads. Stay inside one lease.
 const gaps=[...months].filter(([key,n])=>n<=100&&(counts.get(key)||0)<n)
  .sort(([a],[b])=>b.localeCompare(a))
 let repairs=0
 for(const [key,n] of gaps){
  if(requests>=20||repairs>=3||deadline-Date.now()<14000)break
  const [year,month]=key.split('-')
  repairs++
  let page
  try{
   page=await readPage('/?year='+year+'&month='+Number(month)+(n>10?'&limit=100&page=1':''))
  }catch(error){
   // Keep the base results, but still honor upstream backoff across instances.
   onRepairFailure(error.retry||60)
   partial=true
   break
  }
  const {events}=page
  const candidates=new Map(events.filter(e=>e.event_date?.slice(0,7)===key).map(e=>[e.source_id,e]))
  // Only accept a complete, consistent month. A server ignoring the filter
  // or a changing calendar must not inject unrelated or guessed records.
  if(candidates.size!==n||events.some(e=>e.event_date?.slice(0,7)!==key))continue
  if(activities.some(e=>e.event_date?.slice(0,7)===key&&!candidates.has(e.source_id)))continue
  for(const e of candidates.values())add(e)
 }
 if(remoteEventCount!==null?seen.size!==remoteEventCount:seen.size!==rowsRead)partial=true
 for(const [key,n] of months)if((counts.get(key)||0)!==n)partial=true
 return {activities,remoteEventCount,partial,rowsRead,nickname}
}

// One queue shared by the page and API in this Node instance. Never start a
// second upstream traversal while the previous one is still reading pages.
const MAX_PENDING=4
const MAX_WAIT=32000
function limited(seconds){
 return Object.assign(Error('Limit'),{retry:Math.max(1,Math.ceil(seconds))})
}

async function drain(gate){
 if(gate.running)return
 gate.running=true
 try{
  while(gate.queue.length){
   const now=Date.now()
   if(gate.blocked>now){
    for(const job of gate.queue.splice(0)){
     gate.pending.delete(job.id)
     job.reject(limited((gate.blocked-now)/1000))
    }
    break
   }
   const job=gate.queue[0]
   if(Math.max(now,gate.next)>job.created+MAX_WAIT){
    gate.queue.shift()
    gate.pending.delete(job.id)
    job.reject(limited(Math.max(INTERVAL,(gate.next-now)/1000)))
    continue
   }
   if(gate.next>now){
    await sleep(gate.next-now)
    continue
   }
   gate.queue.shift()
   gate.next=now+INTERVAL*1000
   try{
    // Leave ten seconds of the 60s route budget for rendering and delivery.
    const finish=await reserve()
    let result,backoff=0
    try{
     result=await load(job.id,job.created+50000,seconds=>{backoff=seconds})
    }catch(error){
     if(finish)await finish(error.retry||60).catch(()=>{})
     throw error
    }
    if(backoff)gate.blocked=Date.now()+backoff*1000
    if(finish)await finish(backoff).catch(()=>{gate.blocked=Math.max(gate.blocked,Date.now()+60000)})
    if(!result.partial){
     if(gate.results.size>=32)gate.results.delete(gate.results.keys().next().value)
     gate.results.set(job.id,{result,expires:Date.now()+CACHE_SECONDS*1000})
    }
    job.resolve(result)
   }catch(e){
    if(e.retry)gate.blocked=Date.now()+e.retry*1000
    else if(e.name==='TimeoutError'||e instanceof TypeError)gate.blocked=Date.now()+60000
    job.reject(e)
   }finally{
    gate.pending.delete(job.id)
    gate.next=Math.max(gate.next,Date.now()+1000)
   }
  }
 }finally{gate.running=false}
}

export async function queryUser(id){
 if(!validUser(id))throw Error('Invalid user')
 const gate=globalThis.__ricoEventernote??={
  next:0,blocked:0,running:false,results:new Map(),pending:new Map(),queue:[]
 }
 const now=Date.now()
 for(const [key,item] of gate.results)if(item.expires<=now)gate.results.delete(key)
 if(gate.results.has(id))return gate.results.get(id).result
 if(gate.pending.has(id))return gate.pending.get(id)
 if(gate.blocked>now)throw limited((gate.blocked-now)/1000)
 if(gate.pending.size>=MAX_PENDING||Math.max(now,gate.next)+gate.queue.length*INTERVAL*1000>now+MAX_WAIT)
  throw limited(Math.max(INTERVAL,(gate.next-now)/1000+gate.queue.length*INTERVAL))
 const promise=new Promise((resolve,reject)=>gate.queue.push({id,created:now,resolve,reject}))
 gate.pending.set(id,promise)
 void drain(gate)
 return promise
}
