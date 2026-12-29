// Optional integration test: set RICO_TEST_PYTHON to Python with fakeredis[lua].
// Only synthetic accounts and an in-memory Redis. No external requests.
import assert from 'node:assert/strict'
import {createInterface} from 'node:readline'
import {spawn} from 'node:child_process'
import {queryUser} from '../lib/eventernote.js'
import {reserve} from '../lib/eventernote-limit.js'
const proc=spawn(process.env.RICO_TEST_PYTHON||'python',['-u','-c',`
import sys,json,fakeredis
r=fakeredis.FakeRedis(decode_responses=True)
for line in sys.stdin:
 print(json.dumps(r.execute_command(*json.loads(line))))
`],{stdio:['pipe','pipe','inherit']})
const waiting=[]
createInterface({input:proc.stdout}).on('line',line=>waiting.shift()(JSON.parse(line)))
function redis(args){
 return new Promise(resolve=>{waiting.push(resolve);proc.stdin.write(JSON.stringify(args)+'\n')})
}
const key='rico:en:upstream:v1'
const instance=id=>{
 delete globalThis.__ricoEventernote
 return queryUser(id)
}
for(const k of ['UPSTASH_REDIS_REST_URL','UPSTASH_REDIS_REST_TOKEN','KV_REST_API_URL','KV_REST_API_TOKEN'])delete process.env[k]
process.env.VERCEL_ENV='production'
let reads=0,offline=false
globalThis.fetch=async(url,options)=>{
 if(url==='https://mock.invalid'){
  if(offline)throw Error('offline')
  assert(!options.body.includes('visitor'))
  return Response.json({result:await redis(JSON.parse(options.body))})
 }
 assert.match(url,/^https:\/\/www.eventernote.com\//)
 reads++
 if(url.includes('busy'))return new Response('',{status:429,headers:{'Retry-After':'120'}})
 return new Response('<h1>参加イベント一覧 (0)</h1>')
}
try{
 await assert.rejects(instance('visitor'),e=>e.retry===60)
 assert.equal(reads,0)
 process.env.UPSTASH_REDIS_REST_URL='https://mock.invalid'
 process.env.UPSTASH_REDIS_REST_TOKEN='mock'
 const burst=await Promise.allSettled(Array.from({length:30},(_,i)=>instance('visitor'+i)))
 assert.equal(burst.filter(x=>x.status==='fulfilled').length,1)
 assert.equal(burst.filter(x=>x.reason?.retry>0).length,29)
 assert.equal(reads,1)
 const ttl=await redis(['PTTL',key])
 assert(ttl>8000&&ttl<=10000)
 await redis(['DEL',key])
 const finish=await reserve()
 await redis(['SET',key,'other','EX',60])
 await assert.rejects(finish())
 assert.equal(await redis(['GET',key]),'other')
 await redis(['DEL',key])
 await assert.rejects(instance('busy'),e=>e.retry===120)
 await assert.rejects(instance('visitor'),e=>e.retry>=119)
 await redis(['DEL',key])
 offline=true
 await assert.rejects(instance('visitor'),e=>e.retry===60)
 assert.equal(reads,2)
 console.log('30 isolated gates: 1 read, 29 deferred. Shared backoff, outage and stale owner OK')
}finally{proc.stdin.end()}
