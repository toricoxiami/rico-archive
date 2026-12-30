import assert from 'node:assert/strict'
import {parseImport} from '../lib/import.mjs'
import {validUser} from '../lib/query.mjs'
import {queryUser,parsePage} from '../lib/eventernote.js'
for(const input of ['_system','notice','timeline','https://example.com','a b',''])assert(!validUser(input))
assert(validUser('demo_1'))
assert.equal(parseImport('https://www.eventernote.com/users/demo_1/events?page=2').user,'demo_1')
assert.deepEqual(parseImport('["fc-20270214-1","fc-20270214-2"]').ids,['fc-20270214-1','fc-20270214-2'])
assert.deepEqual(parseImport('[290506,"290506","valencia-1"]').ids,['290506','valencia-1'])
assert.deepEqual(parseImport('<a href="/events/387533">one</a>').ids,['387533'])
const page=ids=>'<title>Fan &amp; Co/demoの参加イベント一覧 (4) Eventernote</title><h1>参加イベント一覧 (4)</h1>'+ids.map(id=>'<li class="clearfix"><h4><a href="/events/'+id+'">Test</a></h4></li>').join('')
assert.equal(parsePage(page([])).total,4)
const original=globalThis.fetch
const times=[]
try{
 globalThis.fetch=async()=>{times.push(Date.now());return new Response(page(times.length===1?[1,2]:[2,3]))}
 const first=queryUser('demo')
 const followers=Array.from({length:20},()=>queryUser('demo'))
 const result=await first
 assert.equal(result.nickname,'Fan & Co')
 assert.deepEqual(result.activities.map(x=>x.source_id),['1','2','3'])
 assert.equal(result.rowsRead,4)
 assert.equal(result.partial,true)
 assert.equal(times.length,2)
 assert(times[1]-times[0]>=990)
 for(const copy of await Promise.all(followers))assert.deepEqual(copy,result)
 assert(!globalThis.__ricoEventernote.results.has('demo'))
 assert.equal(times.length,2)
 delete globalThis.__ricoEventernote
 globalThis.fetch=async()=>new Response('',{status:429,headers:{'Retry-After':'30'}})
 await assert.rejects(queryUser('demo'),e=>e.retry===30)
 await assert.rejects(queryUser('demo'),e=>e.retry>=29)
 console.log('Eventernote pagination, merge, throttling OK')
}finally{globalThis.fetch=original;delete globalThis.__ricoEventernote}

// Virtual time and synthetic pages only. No requests leave this process.
import {mock} from 'node:test'
const flush=()=>new Promise(resolve=>setImmediate(resolve))
mock.timers.enable({apis:['Date','setTimeout'],now:100000})
try{
 const calls=[]
 let release
 globalThis.fetch=async url=>{
  const id=new URL(url).pathname.split('/')[2]
  calls.push([id,Date.now()])
  if(id==='slow')await new Promise(resolve=>{release=resolve})
  if(id==='busy')return new Response('',{status:429,headers:{'Retry-After':'90'}})
  return new Response('<h1>参加イベント一覧 (0)</h1>')
 }
 const burst=['slow','two','three','four'].map(queryUser)
 const duplicate=queryUser('two')
 await assert.rejects(queryUser('overflow'),e=>e.retry>=10)
 mock.timers.tick(11000)
 await flush()
 assert.equal(calls.length,1)
 release()
 const first=await burst[0]
 await flush()
 assert.equal(await queryUser('slow'),first)
 assert.equal(calls.length,1)
 for(const delay of [1000,10000,10000]){
  mock.timers.tick(delay)
  await flush()
 }
 const results=await Promise.all(burst)
 assert.equal(await duplicate,results[1])
 assert.deepEqual(calls,[['slow',100000],['two',112000],['three',122000],['four',132000]])
 const waiting=Promise.allSettled(['busy','busy','queued'].map(queryUser))
 mock.timers.tick(10000)
 await flush()
 for(const outcome of await waiting)assert.equal(outcome.reason.retry,90)
 assert.equal(await queryUser('slow'),first)
 await assert.rejects(queryUser('new'),e=>e.retry===90)
 assert.equal(calls.length,5)
 mock.timers.tick(90000)
 await queryUser('new')
 assert.equal(calls.length,6)
 mock.timers.tick(3600001)
 await queryUser('slow2')
 await flush()
 assert(!globalThis.__ricoEventernote.results.has('slow'))
 console.log('Queue spacing, cache, overflow and shared backoff OK')
}finally{
 mock.timers.reset()
 globalThis.fetch=original
 delete globalThis.__ricoEventernote
}

// Calendar reconciliation: synthetic attendance only. A repeated row can
// replace an entire event without changing the advertised list length.
import {assembleStats} from '../lib/data.js'
const row=(id,date='2026-02-21')=>'<li class="clearfix past">'+date+'<a href="/events/'+id+'"><img></a><h4><a href="/events/'+id+'">Event</a></h4><ul><li>Actor</li></ul></li>'
const calendarLink=(m,n)=>'<a href="/users/demo/events/?year=2026&amp;month='+m+'">'+n+'</a>'
const feb=row(438382)+row(438381)
const complete=feb+row(457543,'2026-02-07')
const list=(body,n=3)=>'<h1>参加イベント一覧 ('+n+')</h1>'+body+calendarLink(2,3)
async function scenario(pages){
 delete globalThis.__ricoEventernote
 const paths=[]
 globalThis.fetch=async url=>{
  paths.push(new URL(url).search)
  assert(paths.length<=pages.length,'unexpected request')
  const reply=pages[paths.length-1]
  return reply instanceof Response?reply:new Response(reply)
 }
 const promise=queryUser('demo')
 for(let i=0;i<pages.length;i++){await flush();mock.timers.tick(1000)}
 const result=await promise
 assert.equal(paths.length,pages.length)
 assert.equal(globalThis.__ricoEventernote.results.has('demo'),!result.partial)
 return {...result,paths}
}
mock.timers.enable({apis:['Date','setTimeout'],now:100000})
try{
 assert.equal(parsePage(row(457543)).events[0].title,'Event')
 const repeated=list(feb+row(438381))
 const fixed=await scenario([repeated,list(complete)])
 assert.equal(fixed.partial,false)
 assert.equal(fixed.rowsRead,3)
 assert.equal(fixed.paths[1],'?year=2026&month=2')
 const stats=assembleStats(fixed.activities)
 assert.deepEqual(stats.matchedEvents.map(x=>x.source_id).sort(),['438381','438382','457543'])
 assert.equal(stats.withSetlistCount,0)
 assert.equal((await scenario([list(complete)])).partial,false)
 assert.equal((await scenario([repeated,repeated])).partial,true)
 for(const wrong of [feb+row(457543,'2026-03-01'),row(1)+row(2)+row(3)]){
  const bad=await scenario([repeated,list(wrong)])
  assert.equal(bad.partial,true)
  assert.equal(bad.activities.length,2)
 }
 const limited=await scenario([repeated,new Response('',{status:429,headers:{'Retry-After':'90'}})])
 assert.equal(limited.partial,true)
 assert.equal(limited.activities.length,2)
 await assert.rejects(queryUser('other'),e=>e.retry>=89)
 const missing=Array.from({length:5},(_,i)=>calendarLink(i+3,1)).join('')
 const capped=await scenario([list(complete)+missing,'','',''])
 assert.equal(capped.partial,true)
 const filler=Array.from({length:94},(_,i)=>row(800000+i,'2024-01-01')).join('')
 const large=await scenario([list(feb+filler+feb+feb,101),list(row(438381),101),list(complete)])
 assert.equal(large.rowsRead,101)
 assert.equal(large.activities.length,97)
 assert(large.activities.some(e=>e.source_id==='457543'))
 assert.equal(large.partial,true)
 console.log('Monthly attendance repair, cache safety and bounded requests OK')
}finally{
 mock.timers.reset()
 globalThis.fetch=original
 delete globalThis.__ricoEventernote
}
