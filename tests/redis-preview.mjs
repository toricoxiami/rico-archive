// Opt in for a single protected preview build. Never touch the live lease.
import {randomUUID,createHash} from 'node:crypto'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {queryUser} from '../lib/eventernote.js'

const env=process.env
if(env.VERCEL_ENV==='preview' && env.VERCEL_GIT_COMMIT_REF==='beta' &&
   env.VERCEL_GIT_COMMIT_MESSAGE?.includes('[redis-check]')){
 const url=env.UPSTASH_REDIS_REST_URL
 if(!url || !env.UPSTASH_REDIS_REST_TOKEN || env.RICO_REQUIRE_SHARED_LIMIT!=='1' ||
    !/^https:\/\/[a-z0-9.-]+\.upstash\.io\/?$/i.test(url))throw Error('Shared limit configuration missing')
 const key=process.argv[2]
 if(!key){
  const probe='rico:probe:'+randomUUID()
  const run=async()=>JSON.parse((await promisify(execFile)(process.execPath,[fileURLToPath(import.meta.url),probe])).stdout)
  const results=await Promise.all([run(),run()])
  assert.equal(results.filter(x=>x.reads===1&&x.retry===0&&x.completed).length,1)
  assert.equal(results.filter(x=>x.reads===0&&x.retry>0&&x.retry<=65).length,1)
  const cooldown=await run()
  assert(cooldown.reads===0&&cooldown.retry>0&&cooldown.retry<=10)
  console.log('REDIS_PROBE_PASS',createHash('sha256').update(new URL(url).hostname).digest('hex').slice(0,16),'one mock read, one blocked, cooldown',cooldown.retry)
 }else{
  assert.match(key,/^rico:probe:[a-f0-9-]{36}$/)
  const send=globalThis.fetch
  let reads=0,retry=0,completed=false
  globalThis.fetch=async(target,options)=>{
   if(target===url){
    const args=JSON.parse(options.body)
    assert.equal(args[0],'EVAL')
    assert.equal(args[3],'rico:en:upstream:v1')
    args[3]=key
    const response=await send(url,{...options,body:JSON.stringify(args)})
    if(args[1].includes('PEXPIRE'))completed=(await response.clone().json()).result===1
    return response
   }
   assert.match(target,/^https:\/\/www\.eventernote\.com\/users\/probe/)
   reads++
   return new Response('<h1>参加イベント一覧 (0)</h1>')
  }
  try{await queryUser('probe'+process.pid)}
  catch(error){if(error.message!=='Shared cooldown')throw error;retry=error.retry}
  console.log(JSON.stringify({reads,retry,completed}))
 }
}
