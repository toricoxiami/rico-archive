import {randomUUID} from 'node:crypto'
import {INTERVAL} from './query.mjs'

// Shared by every production/preview instance using the same Redis database.
// Only a random lease ID and TTL are stored. No account or result data.
const KEY='rico:en:upstream:v1'
const TTL=65000
const acquire=`
if redis.call('SET',KEYS[1],ARGV[1],'NX','PX',ARGV[2]) then return 0 end
return math.max(1,redis.call('PTTL',KEYS[1]))
`
const finish=`
if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end
return redis.call('PEXPIRE',KEYS[1],ARGV[2])
`

function unavailable(){
 return Object.assign(Error('Shared rate limit unavailable'),{retry:60})
}

export async function reserve(){
 const env=process.env
 const upstash=env.UPSTASH_REDIS_REST_URL||env.UPSTASH_REDIS_REST_TOKEN
 const url=upstash?env.UPSTASH_REDIS_REST_URL:env.KV_REST_API_URL
 const token=upstash?env.UPSTASH_REDIS_REST_TOKEN:env.KV_REST_API_TOKEN
 const required=env.VERCEL_ENV==='production'||env.RICO_REQUIRE_SHARED_LIMIT==='1'
 if(!url&&!token&&!required)return null
 if(!url||!token||!/^https:\/\/[a-z0-9.-]+\/?$/i.test(url))throw unavailable()
 const owner=randomUUID()
 async function run(script,ms){
  try{
   const res=await fetch(url,{method:'POST',redirect:'error',cache:'no-store',
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    signal:AbortSignal.timeout(2000),body:JSON.stringify(['EVAL',script,1,KEY,owner,ms])})
   if(!res.ok)throw unavailable()
   const {result}=await res.json()
   if(!Number.isSafeInteger(result)||result<0)throw unavailable()
   return result
  }catch{throw unavailable()}
 }
 const start=Date.now()
 const wait=await run(acquire,TTL)
 if(wait)throw Object.assign(Error('Shared cooldown'),{retry:Math.ceil(wait/1000)})
 const acquired=Date.now()
 if(acquired-start>3000)throw unavailable()
 return async (retry=0)=>{
  const delay=Math.max(1000,INTERVAL*1000-(Date.now()-acquired),retry*1000)
  // If completion fails, leave the long lease in place. Never delete another owner's lease.
  if(await run(finish,delay)!==1)throw unavailable()
 }
}
