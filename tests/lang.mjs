import {build} from 'esbuild'
import fs from 'node:fs'
import {createRequire} from 'node:module'
for(const lang of ['zh','ja','en','ko']){
 const r=await build({stdin:{contents:`
 import {renderToStaticMarkup} from 'react-dom/server'
 import {Languages} from './app/lang'
 import {Header,Home,Catalog,Detail} from './app/archive'
 import Chart from './app/chart'
 import Diary from './app/diary'
 import Footprints from './app/footprints'
 import {Sources} from './app/sources-view'
 import {Profile} from './app/profile'
 import {songs,events,artist} from './lib/archive.mjs'
 const visits=events.filter(e=>['457543','438381','438382'].includes(e.source_id))
 const feb=renderToStaticMarkup(<Languages><Footprints selected={visits} year="2026"/></Languages>)
 if(!/data-period="2026-02"[^>]*>3</.test(feb)||!feb.includes('/appearances/457543')||!feb.includes('UNMASQUERADE'))throw Error('February visits')
 const sample=events.find(e=>e.tracks?.some(x=>!x.excluded&&typeof x.id==='number'))
 const track=sample.tracks.find(x=>!x.excluded&&typeof x.id==='number')
 const one={...sample,event_date:'2025-01-01',tracks:[track]}
 const past=[one,{...one,event_date:'2025-01-02',source_id:'2',tracks:[track,track]},{...one,event_date:'2024-01-01',source_id:'3'}]
 for(const [filter,ids] of [['precure',[79,203,104,105]],['collab',[68,12]],['ave-covers',[905,906]]]){
 const page=renderToStaticMarkup(<Languages><Catalog items={songs} initial={filter}/></Languages>)
 const links=Array.from(page.matchAll(/href="[/]works[/]([0-9]+)"/g),m=>Number(m[1]))
 if(String(links)!==String(ids))throw Error(filter+' '+links)
 }
 for(const order of ['desc','asc']){
 const index=renderToStaticMarkup(<Languages><Catalog items={songs} initialOrder={order}/></Languages>)
 const years=Array.from(index.matchAll(/<summary>([0-9]{4}) /g),m=>m[1])
 if(years.length!==13||years[0]!== (order==='asc'?'2014':'2026')||!index.includes('· 87</small>'))throw Error('Song year index '+years)
 }
 const catalog=renderToStaticMarkup(<Languages><Catalog live items={past} initial="2025" query="2024"/></Languages>)
 if(!catalog.includes('2025 · 0</option>')||!catalog.includes('2024 · 1</option>')||!catalog.includes('aria-live="polite">0 '))throw Error('Filtered year counts')
 for(const [year,total] of [['2025',3],['',4]]){
 const html=renderToStaticMarkup(<Languages><Diary songs={songs} past={past} chartView={['share']} mine={[one]} selected={[one]} year={year}/></Languages>)
 if(!html.includes(total===3?'33.3%':'25.0%'))throw Error('Share '+year)
 if(!html.includes('class="rankComparison">'+{zh:'李子演唱',ja:'歌唱',ko:'리코 가창',en:'Rico performed'}['${lang}']+' '+total+' ')||!html.includes('class="rankTotal"><b>1</b>'))throw Error('Period comparison '+year)
 }
 module.exports=renderToStaticMarkup(<Languages><Header/><Chart events={events} songs={songs}/><Home songs={songs} events={events}/><Catalog items={events} live/><Catalog items={songs}/><Detail item={songs.find(x=>x.id===97)}/><Profile artist={artist}/><Sources artist={artist}/><Diary past={events} mine={[]} selected={[]} songs={songs}/></Languages>)`,resolveDir:process.cwd(),loader:'jsx'},plugins:[{name:'language',setup(b){b.onLoad({filter:/lang\.jsx$/},a=>({contents:fs.readFileSync(a.path,'utf8').replace("useState('zh')","useState('"+lang+"')"),loader:'jsx'}))}}],platform:'node',packages:'external',jsx:'automatic',bundle:true,write:false})
 const m={}
 new Function('module','require',r.outputFiles[0].text)(m,createRequire(import.meta.url))
 for(const word of {zh:['专辑与单曲 CD','chartYears','现场演唱榜','来自トリコ的 X 公开内容','歌曲档案','演出日程','核查来源'],ja:['非公式ファンサイト','検索とプライバシー','Google フォーム','アルバム・シングルCD','ライブ歌唱ランキング','トリコによる X の公開投稿より','楽曲アーカイブ','出演スケジュール','出典'],ko:['앨범 및 싱글 CD','라이브 가창 순위','곡 아카이브','공연 일정','조회 및 개인정보','잦은 조회는 삼가 주세요','음반 / CD별'],en:['Albums &amp; singles','Live performance chart','From public X posts by torico','Song archive','Event calendar','Source']}[lang])if(!m.exports.includes(word))throw Error(word)
 if(m.exports.split('class="songtiles"').length!==3)throw Error('Expected two project groups')
 console.log(lang,'OK')
}
