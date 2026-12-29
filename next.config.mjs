import {buildId} from './scripts/build-id.mjs'
export default {reactStrictMode:true,experimental:{cpus:3},env:{NEXT_PUBLIC_RICO_STAGE:process.env.VERCEL_ENV==='production'&&process.env.RICO_PUBLIC_BETA==='1'?'public':'preview',NEXT_PUBLIC_RICO_BUILD:buildId()}}
