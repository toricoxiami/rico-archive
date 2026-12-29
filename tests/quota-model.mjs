import assert from 'node:assert/strict'
import {publicApi} from '../lib/visibility.mjs'
const counts=new Map()
function allowed({ip,second,path,verifiedSearch=false,prefetch=false,method='GET'}){
 if(method!=='GET'||verifiedSearch||prefetch||!(publicApi(path)||/^\/(works|appearances)\/[^/]+$/.test(path)))return true
 const key=ip+'-'+Math.floor(second/60)
 counts.set(key,(counts.get(key)||0)+1)
 return counts.get(key)<=120
}
const burst={ip:'example',second:0,path:'/works/97'}
for(const [second,n] of [[0,296],[60,559]]){
 const passed=Array.from({length:n},()=>allowed({...burst,second})).filter(Boolean)
 assert.equal(passed.length,120)
}
for(const change of [{verifiedSearch:true},{prefetch:true},{ip:'other'},{path:'/api/v1/stats'},{path:'/icon.svg'},{path:'/'}])assert(allowed({...burst,...change}))
assert(!allowed({...burst,path:'/api/v1/works',userAgent:'Googlebot'}))
console.log('Simulation only: 240 allowed, 615 limited')
