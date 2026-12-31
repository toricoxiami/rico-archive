import ko from '../lib/ko.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
import {events,songs} from '../lib/archive.mjs'
import {recapData,shareText} from '../lib/recap.mjs'
import {diary,rankedSongs,intervals} from '../lib/diary.mjs'
import {buildId} from '../scripts/build-id.mjs'
import './privacy.mjs'
const shows=events.filter(e=>e.tracks?.length)
const selected=shows.filter(e=>e.event_date.startsWith('2026'))
const card=recapData(selected,shows,events,songs,'2026')
assert.equal(card.top.length,10)
const scopedSample=[
 {source_id:'a',event_date:'2025-01-01',tracks:[{id:24}]},
 {source_id:'b',event_date:'2026-01-01',tracks:[{id:24},{id:24},{id:140}]},
 {source_id:'c',event_date:'2026-02-01',tracks:[{id:140},{id:24,excluded:true}]}
]
const scoped=key=>recapData(scopedSample,scopedSample,scopedSample,songs,'2026',key)
const solo=scoped('rico'),band=scoped('bandori')
assert.deepEqual([solo.shows,solo.plays,solo.fresh,solo.returnSong.days,solo.top[0].total],[1,2,0,365,2])
assert.deepEqual([band.shows,band.plays,band.fresh,band.shareTop[0].total,band.trend[1][1]],[2,2,1,2,1])
assert.equal(recapData(scopedSample,scopedSample,scopedSample,songs,'2025','bandori').shows,0)
const unknown=recapData([{source_id:'0',event_date:'2025-03-01'}],[],[],songs,'2025')
assert.equal(unknown.total,0)
assert(!shareText(unknown,'2025','ja').includes('0/0'))
assert.match(shareText(unknown,'2025','ja'),/集計できるセトリはありません/)
const dates=['2024-03-01','2024-02-28','2024-02-28'].map(event_date=>({event_date}))
assert.deepEqual(intervals(dates).longest,{from:'2024-02-28',to:'2024-03-01',days:2})
assert.equal(intervals(dates.slice(1)).longest,null)
const mixed=recapData(selected.slice(0,8),selected.slice(0,8),events,songs,'2026')
for(const x of mixed.top){
 const id=songs.find(s=>s.title===x.title).id
 assert.equal(x.total,diary(selected).counts.get(id))
}
assert.deepEqual(card.top.map(x=>x.title),rankedSongs(songs,diary(selected)).slice(0,10).map(x=>x.song.title))
assert(card.top.every(x=>x.count===x.total))
for(const e of shows)for(const field of [e.title,e.venue,e.event_date])if(field?.length>5)assert(!JSON.stringify(card).includes(field))
assert(songs.find(x=>x.id===39).shows.some(x=>x.version?.includes('青山なぎさ')))
if(process.argv.includes('--offline')) assert(fs.readFileSync('RicoArchive.html','utf8').includes(buildId()))
const buildResult=await build({stdin:{contents:`
 import {paint} from './app/year-card'
 import {traffic} from './lib/traffic.mjs'
 import sitemap from './app/sitemap.js'
 import {proxy} from './proxy.js'
 import robots from './app/robots.js'
 import {renderToStaticMarkup as render} from 'react-dom/server'
 import {Languages} from './app/lang'
 import {Detail} from './app/archive'
 import Diary from './app/diary'
 import {songs,events} from './lib/archive.mjs'
 const pair=events.filter(e=>e.event_date==='2026-12-26')
 module.exports={traffic,sitemap,paint,proxy,robots,html:render(<Languages><Detail item={songs.find(s=>s.id===39)}/><Detail item={pair[0]}/><Diary selected={pair} mine={pair} past={events} songs={songs}/></Languages>)}
`,resolveDir:process.cwd(),loader:'jsx'},platform:'node',packages:'external',bundle:true,write:false,jsx:'automatic'})
const m={}
new Function('module','require',buildResult.outputFiles[0].text)(m,createRequire(import.meta.url))
const {paint,proxy,robots,html}=m.exports
assert.equal(card.trend.length,12)
assert.equal(card.trend.reduce((s,[,n])=>s+n,0),card.plays)
const [a,b]=songs
const past=[{source_id:1,event_date:'2025-12-31',tracks:[{id:a.id}]},
 {source_id:2,event_date:'2026-01-02',tracks:[{id:a.id},{id:b.id},{id:b.id,excluded:true}]}]
const sample=recapData(past.slice(1),past,past,songs,'2026')
const more=[...past,{source_id:3,event_date:'2026-02-01',tracks:[{id:a.id}]}]
const ratio=recapData(past.slice(1),past,more,songs,'2026')
assert.deepEqual(ratio.shareTop.map(x=>[x.title,x.count,x.total,x.rank]),[[b.title,1,1,1],[a.title,1,2,2]])
assert.deepEqual(sample.shareTop.map(x=>x.rank),[1,1])
assert.deepEqual(sample.firstSongs,[b.title])
assert.equal(sample.rareCount,2)
assert.equal(sample.returnSong.days,2)
assert.deepEqual(sample.trend.slice(0,2),[['01',2],['02',0]])
assert.deepEqual(recapData(past,past,past,songs).trend,[['2025',1],['2026',2]])
assert.match(shareText(sample,'2026','ja'),/2026年.*歌声に会いに行った[\s\S]*1曲は、.*初めて生で/)
const example={shows:12,unique:47,plays:79,fresh:21,total:7,covered:7}
const now=Date.now
try{
 Date.now=()=>Date.parse('2026-12-31T14:59:59Z')
 const text=shareText(example,'2026','ja')
 assert.ok(text.startsWith('2026年、佐々木李子さんの歌声に会いに行った12回の思い出。\n会場で聴けたのは47曲、延べ79曲！\nそのうち21曲は、今年初めて生で聴けた曲でした。\n来年はどんな曲に出会えるかな？🐦'))
 for(const r of [example,{shows:596,unique:235,plays:1259,fresh:235,total:172,covered:164}]){
  assert([...shareText(r,'2026','ja')].reduce((n,c)=>n+(c.codePointAt(0)>4351?2:1),0)<=280)
 }
 Date.now=()=>Date.parse('2026-12-31T15:00:00Z')
 assert.match(shareText(example,'2026','ja'),/その年.*\n次は/)
 assert(!shareText({...example,fresh:0},'2026','ja').includes('初めて'))
}finally{Date.now=now}
for(const lang of ['ja','zh','en','ko'])assert(!/2026-|undefined|userId/.test(shareText(card,'2026',lang)))
for(const theme of ['wine','blue','gold','reversi'])for(const shape of ['wide','square','portrait'])
for(let lang=0;lang<4;lang++)for(const mode of ['top','share','journey']){
 const story=mode==='journey'
 const texts=[]
 const context=new Proxy({measureText:s=>({width:s.length*12}),createLinearGradient:()=>({addColorStop(){}}),fillText:(...args)=>texts.push(args)},{get:(o,k)=>o[k]??(()=>{})})
 const canvas={getContext:()=>context}
 const long='長いタイトル'.repeat(40)
 const sampleCard={...card,byShare:mode==='share',firstSongs:[long],top:card.top.map((s,i)=>i?s:{...s,title:long})}
 const nickname=['Torico','鳥'.repeat(84),'米'.repeat(185),'토리코'][lang]
 paint(canvas,sampleCard,'2026',shape,theme,(...labels)=>lang===3?ko[labels[0]]:labels[lang],story,nickname)
 const rendered=texts.filter(([s])=>s.startsWith(nickname[0])&&nickname.startsWith(s.replace(/…$/,''))).map(([s])=>s).join('')
 if(lang===2)assert(rendered.endsWith('…'))
 else assert.equal(rendered,nickname)
 assert(texts.some(([s])=>s.startsWith('長い')&&s.endsWith('…')))
 assert(texts.every(([s,x,y])=>x>=0&&x<=canvas.width&&y>=0&&y<=canvas.height&&!/undefined|NaN|2026-/.test(s)))
 assert.equal(texts.filter(([s])=>s.endsWith('%')).length,story?0:10)
 if(lang===1&&story)assert(texts.some(([s])=>s==='ライブの軌跡'))
}
console.log('144 card layouts OK')
for(const word of ['我的现场时间轴','补充歌单或纠错','最早收录','Orchestra Ver.','liveStep'])assert(html.includes(word),word)
assert.equal(robots().rules[0].disallow,'/')
process.env.SITE_URL='https://riconotorico.live/'
const urls=m.exports.sitemap().map(x=>new URL(x.url).href)
assert.equal(new Set(urls).size,urls.length)
assert(urls.every(u=>/^https:\/\/riconotorico\.live\/(?:ranking|wiki|sources|api|(?:works|appearances)(?:\/(?:\d+|valencia-[12]|fc-20270214-[12]|paper-\d{8}))?)?$/.test(u)))
assert.equal(robots().sitemap,'https://riconotorico.live/sitemap.xml')
const req={nextUrl:new URL('https://localhost/api/v1/stats?userId=TEST_ONLY'),method:'GET',headers:new Headers()}
for(const key of ['RICO_HOSTED','VERCEL_ENV','VERCEL_URL','VERCEL','RICO_LOCAL_COUNTS'])delete process.env[key]
proxy(req)
assert.equal(m.exports.traffic.snapshot().stats,0)
process.env.RICO_LOCAL_COUNTS='1'
proxy(req)
for(const path of ['/','/works/97','/api/v1/works','/api/v1/appearances','/api/openapi.json','/private/TEST_ONLY','/_next/file.js']){
 proxy({...req,nextUrl:new URL(path,req.nextUrl)})
}
proxy({...req,method:'POST'})
proxy({...req,headers:new Headers({rsc:'1'})})
proxy({...req,headers:new Headers({purpose:'prefetch'})})
assert.deepEqual(m.exports.traffic.snapshot(),{pages:2,stats:1,works:1,appearances:1,schema:1})
process.env.VERCEL_ENV='production'
assert.equal(proxy().status,403)
const publicReq={...req,headers:new Headers({host:'riconotorico.live'})}
process.env.SITE_URL='https://riconotorico.live'
delete process.env.RICO_PUBLIC_BETA
assert.equal(proxy(publicReq).status,403)
process.env.RICO_PUBLIC_BETA='1'
assert.equal(proxy(req).status,403)
assert.equal(proxy(publicReq).status,200)
assert.equal(robots().rules[0].allow,'/')
for(const path of ['/api','/works/97','/appearances/72175','/api/openapi.json','/api/v1/meta','/api/v1/works/97/performances','/stats']){
 const r=proxy({...publicReq,nextUrl:new URL(path,req.nextUrl)})
 assert.equal(r.status,200,path)
 assert.equal(r.headers.has('X-Robots-Tag'),path.startsWith('/api/')||path==='/stats',path)
}
assert.equal(proxy(publicReq).headers.get('Referrer-Policy'),'no-referrer')
for(const path of ['/maintenance','/maintenance/','/maintenance.rsc','/api-doc','/api/v1/private','/api/v1/stats/export']){
 assert.equal(proxy({...publicReq,nextUrl:new URL(path,req.nextUrl)}).status,404)
}
delete process.env.RICO_PUBLIC_BETA
process.env.VERCEL_ENV='preview'
proxy(req)
assert.equal(m.exports.traffic.snapshot().stats,1)
assert.match(proxy().headers.get('X-Robots-Tag'),/noindex/)
console.log('Beta guard, history, timeline, feedback, top ten and privacy OK',buildId())

for(const lang of ['zh','ja','en','ko'])for(const scope of ['','rico','bandori']){
 const caption=shareText({...card,scope},'2026',lang)
 if(lang==='ko')assert.match(caption,/처음 들은 곡/)
 assert.equal(caption.match(/https?:\/\//g)?.length,1)
 assert.ok(caption.includes('\nhttps://riconotorico.live/\n#佐々木李子'))
 assert.ok(caption.includes('\n※'))
 assert.equal(caption.split('#りこのトリコ').length,2)
 assert(!caption.includes('\\n'))
}

const mix=[{source_id:'mock',event_date:'2026-01-01',tracks:[{id:905},{id:127},{id:24}]}]
const coverMixRecap=recapData(mix,mix,mix,songs)
assert.deepEqual([coverMixRecap.rareCount,coverMixRecap.rare,coverMixRecap.unique,coverMixRecap.fresh,coverMixRecap.plays],[1,songs.find(s=>s.id===24).title,3,3,3])
const onlyCover=recapData(mix,mix,mix,songs,'','bandori')
assert.deepEqual([onlyCover.rareCount,onlyCover.rare,onlyCover.plays],[0,undefined,2])
for(const lang of ['zh','ja','en','ko']){
 const note=shareText({...card,total:11,covered:8},'2026',lang).split('※')[1].split('\n')[0]
 assert(note.includes('11')&&note.includes('8')&&/部分|一部|partial|일부/.test(note))
 assert(!shareText(unknown,'',lang).includes('undefined'))
 const longest=shareText(recapData(events,events,events,songs),'',lang)
 assert([...longest].reduce((n,c)=>n+(c.codePointAt(0)>4351?2:1),0)<=280)
}
