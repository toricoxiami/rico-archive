import {songs,events} from './lib/archive.mjs'
import {buildId} from './scripts/build-id.mjs'
export default {reactStrictMode:true,experimental:{cpus:3},env:{RICO_WORK_IDS:songs.map(x=>x.id).join(','),RICO_EVENT_IDS:events.map(x=>x.source_id).join(','),NEXT_PUBLIC_RICO_STAGE:process.env.VERCEL_ENV==='production'&&process.env.RICO_PUBLIC_BETA==='1'?'public':'preview',NEXT_PUBLIC_RICO_BUILD:buildId()}}
