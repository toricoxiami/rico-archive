import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const mock=`
 globalThis.fetch=async input=>{
  const url=new URL(input.url||input)
  if(url.hostname!=='www.eventernote.com')throw Error('External access disabled')
  console.log('MOCK_PAGE',url.pathname)
  await new Promise(resolve=>setTimeout(resolve,600))
  if(url.pathname==='/users/sample/events'||url.pathname==='/users/sample/events/'){
   const month=url.searchParams.get('month')
   if(month&&!(month==='2'&&url.searchParams.get('year')==='2026'))throw Error('Unexpected month')
   const ids=month?[438382,438381,457543]:[438382,438381,438381,999999999]
   return new Response('<h1>参加イベント一覧 ('+ids.length+')</h1>'+
    ids.map(id=>'<li>'+(id===999999999?'2025-01-01':id===457543?'2026-02-07':'2026-02-21')+'<h4><a href="/events/'+id+'">Sample</a></h4></li>').join('')+
    '<a href="/users/sample/events/?year=2026&amp;month=2">3</a>')
  }
  return new Response('<h1>参加イベント一覧 (2)</h1><li><a href="/events/340540">Sample</a></li><li><a href="/events/999999999">Unrelated</a></li>')
 }`
const server=spawn(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(mock),require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p','38681'],{stdio:['ignore','pipe','inherit']})
let logs=''
server.stdout.on('data',chunk=>{logs+=chunk})
const base='http://127.0.0.1:38681'
const api=id=>fetch(base+'/api/v1/stats?userId='+id)
try{
 for(let i=0;i<60;i++){
  if(await fetch(base).catch(()=>null))break
  await new Promise(r=>setTimeout(r,250))
 }
 const [view,...copies]=await Promise.all([fetch(base+'/stats?userId=sample'),...Array.from({length:12},()=>api('sample'))])
 const html=await view.text()
 assert.match(html,/@sample/)
 assert.match(html,/おりこうさんの集い/)
 assert(!html.includes('999999999'))
 for(const res of copies){
  assert.equal(res.status,200)
  const data=await res.json()
  assert.equal(data.rowsRead,4)
  assert.equal(data.totalUserEvents,4)
  assert.equal(data.partial,false)
  assert.deepEqual(data.matchedEvents.map(e=>e.source_id).sort(),['438381','438382','457543'])
  assert(!JSON.stringify(data).includes('999999999'))
  for(const field of ['userId','nickname','activities'])assert(!(field in data))
 }
 const imported=await fetch(base+'/api/v1/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({userId:'sample'})})
 assert.equal(imported.status,200)
 const merged=await imported.json()
 assert(!JSON.stringify(merged).includes('999999999'))
 assert.deepEqual(merged.matchedEvents.map(e=>e.source_id).sort(),['438381','438382','457543'])
 assert.equal((logs.match(/MOCK_PAGE/g)||[]).length,2)
 const burst=await Promise.all(Array.from({length:10},(_,i)=>api('visitor'+i)))
 const rejected=burst.filter(r=>r.status===429)
 assert.equal(rejected.length,7)
 assert(rejected.every(r=>Number(r.headers.get('retry-after'))>0))
 assert.equal(burst.filter(r=>r.status===200).length,3)
 assert.equal((logs.match(/MOCK_PAGE/g)||[]).length,5)
 console.log('SSR + 12 API calls: 1 mock page + 1 month repair. 10 different accounts during cooldown: 3 served, 7 deferred.')
}finally{server.kill()}
