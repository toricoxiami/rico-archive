import {parseImport} from './import.mjs'
export const attendanceKey='rico.attendance'
const rollbackKey='rico.mergeUndo.v1'
const format='rico-attendance'
function normalize(rows){
 if(!Array.isArray(rows)||!rows.every(x=>(typeof x==='string'||Number.isSafeInteger(x))&&/^(?:[1-9]\d{0,14}|valencia-[12]|fc-20270214-[12]|paper-\d{8})$/.test(x)))throw Error('invalid')
 return [...new Set(rows.map(String))]
}
export function backup(rows){
 const ids=normalize(rows)
 return {format,version:1,createdAt:new Date().toISOString(),count:ids.length,ids}
}
export function decode(text,file=''){
 const s=text.trim()
 if(s.startsWith('{')||s.startsWith('[')||/\.json$/i.test(file)){
  const data=JSON.parse(s)
  if(Array.isArray(data))return {kind:'legacy',ids:normalize(data),size:data.length}
  if(data?.format!==format||data.version!==1||!Array.isArray(data.ids)||data.count!==data.ids.length||
     typeof data.createdAt!=='string'||!Number.isFinite(Date.parse(data.createdAt)))throw Error('invalid')
  return {kind:'v1',ids:normalize(data.ids),size:data.count,createdAt:data.createdAt}
 }
 const {ids}=parseImport(s)
 if(!ids)throw Error('invalid')
 return {kind:'list',ids:normalize(ids),size:ids.length}
}
export function plan(files,current,events,cut){
 const previous=new Set(current),catalog=new Map(events.map(e=>[e.source_id,e]))
 const accepted=new Set(),ignored=new Set(),pending=new Set()
 let size=0
 for(const f of files){
  size+=f.size
  for(const id of f.ids){
   const e=catalog.get(id)
   if(!e||e.event_date>cut){
    // Ordinary Eventernote pages also contain unrelated shows.
    if(f.kind==='list'){ignored.add(id);continue}
    pending.add(id)
   }
   accepted.add(id)
  }
 }
 const added=[...accepted].filter(id=>!previous.has(id))
 return {files,added,pending:[...pending],ignored:[...ignored].filter(id=>!accepted.has(id)),existing:accepted.size-added.length,
  repeated:size-new Set([...accepted,...ignored]).size}
}
export function readRecords(store){
 const raw=store.getItem(attendanceKey)
 return raw===null?[]:normalize(JSON.parse(raw))
}
export function undoAvailable(store){
 try{
  const item=JSON.parse(store.getItem(rollbackKey))
  if(!item||JSON.stringify(readRecords(store))!==JSON.stringify(item.after))return false
  const before=normalize(item.before)
  return before.length<item.after.length&&before.every((id,i)=>item.after[i]===id)
 }catch{return false}
}
export function storeRecords(store,rows,merge=false){
 const before=readRecords(store),after=normalize(rows)
 if(JSON.stringify(before)===JSON.stringify(after))return after
 const last=store.getItem(rollbackKey)
 if(merge)store.setItem(rollbackKey,JSON.stringify({before,after}))
 try{store.setItem(attendanceKey,JSON.stringify(after))}
 catch(err){
  if(merge){if(last===null)store.removeItem(rollbackKey);else store.setItem(rollbackKey,last)}
  throw err
 }
 if(!merge)try{store.removeItem(rollbackKey)}catch{}
 return after
}
export function undoMerge(store){
 if(!undoAvailable(store))throw Error('changed')
 return storeRecords(store,JSON.parse(store.getItem(rollbackKey)).before)
}
