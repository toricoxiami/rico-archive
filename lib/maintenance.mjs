import {status} from './coverage.mjs'
import {compile} from './sets.mjs'
const norm=x=>x.normalize('NFKC').toLowerCase().replace(/[\s’'‘・.！!〜~「」]/g,'')
const aliases={MJC:154,'豪华绚烂祭':155,'詩をまくもの':156,"Let's GAME!!":86,'神匿':67,'酩酊specialver':80}
export function evidence(url){
 try{
  const u=new URL(url)
  if(u.protocol!=='https:'||u.username||u.password)return 'invalid'
  if(/(^|\.)(x|twitter)\.com$/i.test(u.hostname))return /^\/\w+\/status\/\d+\/?$/.test(u.pathname)?'x':'invalid'
  return 'web'
 }catch{return 'invalid'}
}
export function reviewBatch(text,events,songs){
 const lookup=new Map()
 for(const s of songs){
  const k=norm(s.title)
  lookup.set(k,lookup.has(k)?null:s.id)
 }
 for(const [name,id] of Object.entries(aliases))if(songs.some(s=>s.id===id))lookup.set(norm(name),id)
 const groups=text.trim().split(/\r?\n\s*\r?\n/).filter(Boolean)
 const results=groups.map(block=>{
  const [header,...lines]=block.split(/\r?\n/).map(x=>x.trim())
  const [when,url='',flag='',extra]=header.split('|').map(x=>x.trim())
  const date=when.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:\s+(.*))?$/)
  const candidates=events.filter(e=>date?
   e.event_date===[date[1],date[2].padStart(2,'0'),date[3].padStart(2,'0')].join('-')&&
   norm([e.source_id,e.title,e.venue].join(' ')).includes(norm(date[4]||'')):
   e.source_id===when.replace(/^#|^https:\/\/(?:www\.)?eventernote\.com\/events\//,'').replace(/\/$/,''))
  const current=candidates.length===1?candidates[0]:null
  const issues=[],tracks=[],versions={},short=[],fragment=[],diff=[]
  const kind=evidence(url)
  if(kind==='invalid')issues.push('source')
  if(extra!==undefined||!['','partial','full','unordered'].includes(flag))issues.push('flag')
  if(!current)issues.push(candidates.length?'ambiguous':'event')
  if(current&&status(current)==='none')issues.push('silent')
  const row={event:current?.source_id,source:url,tracks}
  if(flag!=='full')row.partial=true
  if(flag==='unordered')row.unordered=true
  let order=0,encore=false
  for(const raw of lines){
   if(/^[-—\s]*(アンコール|encore|安可)[—\s-]*$/i.test(raw)){encore=true;continue}
   const part=raw.normalize('NFKC').match(/^(?:M(\d+)\s*[.:、-]?\s*|(\d+)[.、)]\s*|(\d+)\s+)?(.+)$/i)
   if(!part){issues.push('track');continue}
   const n=Number(part[1]??part[2]??part[3]??order+1)
   if(!Number.isSafeInteger(n)||n<0||tracks.length&&n<=order)issues.push('order')
   order=n
   let name=part[4].trim()
   const tag=name.match(/\s*[(\[](短版|ショート|short|清唱|アカペラ|a cappella|一句|snippet|一節)[)\]]$/i)
   if(tag){
    name=name.slice(0,tag.index)
    if(/短版|ショート|short/i.test(tag[1]))short.push(n)
    else if(/一句|snippet|一節/i.test(tag[1]))fragment.push(n)
    else versions[n]='A cappella'
   }
   if(encore){if(row.encore!=null)issues.push('order');row.encore=n;encore=false}
   const id=/^#\d+$/.test(name)?Number(name.slice(1)):lookup.get(norm(name))
   const s=songs.find(v=>v.id===id)
   if(!s||s.category==='unknown')issues.push('track')
   tracks.push([n,s?.id??name])
  }
  if(row.unordered&&row.encore!=null)issues.push('order')
  if(!tracks.length||encore)issues.push('empty')
  if(short.length)row.short=short
  if(fragment.length)row.fragment=fragment
  if(Object.keys(versions).length)row.versions=versions
  const prior=current?.tracks||[]
  const before=new Map(prior.map(x=>[x.order,x.id])),after=new Map(tracks)
  for(const n of [...new Set([...before.keys(),...after.keys()])].sort((a,b)=>a-b)){
   if(before.get(n)!==after.get(n))diff.push([n,before.get(n),after.get(n)])
  }
  if(prior.length){
   if(current.setInfo?.localOrder)issues.push('conflict')
   if(current.setInfo?.author==='bandori.live')issues.push('separate')
   if(!diff.length)issues.push('duplicate')
   else if(current.setInfo?.unordered||row.unordered||diff.some(([,old])=>old!==undefined))issues.push('conflict')
   else if(!current.setInfo?.partial)issues.push('complete')
   if(prior.some(v=>!!current.setInfo.short?.includes(v.order)!==short.includes(v.order)||!!v.excluded!==fragment.includes(v.order)||
    versions[v.order]&&current.setInfo.versions?.[v.order]!==versions[v.order]))issues.push('conflict')
   if(row.encore!=null&&current.setInfo.encore!=null&&row.encore!==current.setInfo.encore)issues.push('conflict')
  }
  if(!issues.length)try{compile([row],events,songs)}catch{issues.push('order')}
  return {row,kind,current,candidates,issues:[...new Set(issues)],diff}
 })
 const seen=new Map()
 for(const r of results){
  const id=r.row.event
  if(!id)continue
  if(seen.has(id)){
   const first=seen.get(id)
   if(!first.issues.includes('batch'))first.issues.push('batch')
   r.issues.push('batch')
  }else seen.set(id,r)
 }
 return results
}

// Browser drafts are untrusted input. Recheck against the current private database.
export function planMerge(old,input,events,songs){
 if(!Array.isArray(input)||!input.length)throw Error('Empty draft')
 compile(input,events,songs)
 const merged=new Map(old.map(s=>[s.event,s]))
 const changes=[]
 for(const row of input){
  const {event,tracks,source}=row
  const current=events.find(e=>e.source_id===event),before=merged.get(event)
  if(!current||status(current)==='none'||(!before&&current.tracks))throw Error(event+' · protected event')
  if(evidence(source)==='invalid')throw Error(event+' · invalid source')
  if(Object.keys(row).some(k=>!['event','tracks','source','encore','partial','unordered','short','fragment','versions'].includes(k)))throw Error(event+' · unsupported draft fields')
  if(row.partial!=null&&typeof row.partial!=='boolean'||row.unordered!=null&&typeof row.unordered!=='boolean'||row.unordered&&!row.partial)throw Error(event+' · invalid completeness')
  const ids=new Map(tracks)
  if(tracks.some(([n,id])=>!Number.isSafeInteger(n)||!songs.some(s=>s.id===id&&s.category!=='unknown')))throw Error(event+' · unconfirmed song')
  for(const field of ['fragment','short'])if(row[field]&&(!Array.isArray(row[field])||row[field].some(n=>!ids.has(n))))throw Error(event+' · invalid metadata')
  for(const [n,v] of Object.entries(row.versions||{}))if(!ids.has(+n)||v!=='A cappella')throw Error(event+' · invalid version')
  if(before){
   if(!before.partial||before.localOrder||before.unordered||row.unordered||before.tracks.length>=tracks.length)throw Error(event+' · duplicate or replacement')
   for(const [n,id] of before.tracks){
    if(ids.get(n)!==id||['fragment','short'].some(k=>!!before[k]?.includes(n)!==!!row[k]?.includes(n))||
     row.versions?.[n]&&row.versions[n]!==before.versions?.[n])throw Error(event+' · conflict M'+n)
   }
   if(row.encore!=null&&before.encore!=null&&before.encore!==row.encore)throw Error(event+' · encore conflict')
  }
  const next={...before,...row}
  if(before){
   next.partial=!!row.partial
   next.source=before.source
   if(before.versions)next.versions={...before.versions,...row.versions}
   if(source!==before.source&&!before.more?.some(([url])=>url===source))next.more=[...before.more||[],[source,'Source']]
  }
  merged.set(event,next)
  changes.push({event,before:before??null,after:next})
 }
 const out=[...merged.values()]
 compile(out,events,songs)
 return {out,changes}
}
