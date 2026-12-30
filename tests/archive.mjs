import {indexDate} from '../lib/song-years.mjs'
import assert from 'node:assert/strict'
import {songs,events,findRecord} from '../lib/archive.mjs'
import {works,assembleStats} from '../lib/data.js'
assert.equal(songs.length,235)
assert.deepEqual(songs.filter(s=>!indexDate(s)).map(s=>s.id),[94,112,195])
const indexed=id=>indexDate(songs.find(s=>s.id===id))
assert.equal(indexed(163).date,'2025-10-31')
assert.equal(indexed(932).date,'2024-08-12')
assert.equal(indexed(127).date,'2024-07-10')
assert.equal(songs.filter(s=>indexDate(s)?.basis==='show').length,37)
for(const song of songs){
 const entry=indexDate(song)
 if(entry?.basis!=='show')continue
 const matching=events.filter(e=>e.tracks?.some(t=>t.id===song.id&&!t.excluded))
 assert.equal(entry.date,matching.map(e=>e.event_date).sort()[0])
 assert.ok(matching.some(e=>entry.source==='/appearances/'+e.source_id&&e.event_date===entry.date))
}
assert.equal(events.find(e=>String(e.source_id)==='333643').title,'Ave Mujica 0th LIVE「Primo die in scaena」')
for(const id of [905,906]){
 const song=songs.find(s=>s.id===id)
 assert.equal(song.byline,'三角初華 / ドロリス（佐々木李子）')
 assert.equal(song.category,'cover')
 assert.equal(song.shows.find(e=>String(e.id)==='333643').title,'Ave Mujica 0th LIVE「Primo die in scaena」')
}
import {sections,memberships} from '../lib/song-groups.mjs'
assert.equal(new Set(songs.map(x=>x.id)).size,235)
const grouped=songs.map(memberships)
assert.ok(grouped.every(g=>g.length))
assert.deepEqual(sections.map(([k])=>grouped.filter(g=>g.some(x=>x.key===k)).length),[95,37,52,9,32,4,9])
assert.deepEqual(songs.filter(s=>memberships(s).length>1).map(s=>s.id),[68,905,906])
assert.deepEqual(grouped.flat().filter(g=>g.sub==='ave').length,34)
for(const [id,track] of [[79,2],[203,13]]){
 const song=songs.find(x=>x.id===id)
 assert.equal(song.album.track,track)
 assert.equal(memberships(song)[0].sub,'precure')
}
assert.match(songs.find(s=>s.id===124).versionTitle,/Piano/)
assert.equal(songs.find(s=>s.id===932).category,'cover')
assert.equal(events.length,596)
assert.equal(findRecord(events,'502404').event_date,'2027-01-10')
assert.equal(findRecord(events,'505517').event_date,'2027-02-06')
assert.equal(new Set(events.map(e=>e.id)).size,596)
assert.equal(works.find(x=>x.id===110).title.normalize(),works.find(x=>x.id===116).title)
assert.equal(findRecord(songs,'110').id,116)
for(const list of [songs,events]){
 assert.equal(new Set(list.map(x=>x.id)).size,list.length)
 for(const x of list){
 assert(Number.isInteger(x.id))
 assert.equal(findRecord(list,String(x.source_id??x.id)),x)
 }
 assert.equal(findRecord(list,'missing'),undefined)
}
const s=assembleStats([events[0],events[0]])
assert.equal(s.matchedAppearanceCount,1)
assert.equal(s.withSetlistCount,0)
console.log('OK: detail mappings, alias, deduplication, missing setlists')
import {compile,summary} from '../lib/sets.mjs'
const pair=events.filter(e=>['387533','387534'].includes(e.source_id))
assert.equal(assembleStats(pair).heardWorks,10)
assert.equal(summary(pair).length,10)
assert(summary(pair).every(x=>x.count===2))
assert.throws(()=>compile([{event:'387533',source:'https://example.org',tracks:[[1,97],[1,98]]}],events,songs))
assert.equal(findRecord(songs,'97').shows.filter(x=>pair.some(e=>e.source_id===x.id)).length,2)
const solo=['419496','428097','463462','463463'].map(id=>findRecord(events,id))
assert.deepEqual(solo.map(e=>e.tracks.length),[16,20,20,20])
assert.equal(solo[1].tracks[18].id,165)
assert.equal(solo[1].setInfo.encore,18)
assert.deepEqual(solo.slice(2).map(e=>e.tracks[5].id),[19,13])
assert.equal(summary(solo).length,assembleStats(solo).heardWorks)
console.log('Solo shows',solo.length,'Distinct songs',summary(solo).length)

const sets=events.filter(e=>e.tracks);console.log(sets.length,sets.flatMap(e=>e.tracks).length,summary(sets).length);assert.equal(summary(sets).length,assembleStats(sets).heardWorks);assert.equal(assembleStats([{source_id:'417364'}]).heardWorks,17);assert.equal(assembleStats([{source_id:'333643'}]).heardWorks,11)

const christmas=findRecord(events,'290506')
assert.equal(christmas.tracks.length,15)
assert.equal(summary([christmas]).length,14)
assert.equal(summary([christmas]).find(x=>x.id===85).count,2)
assert.equal(findRecord(events,'496712').event_date,'2026-12-06')
assert.equal(assembleStats([{source_id:'488083'}]).heardWorks,2)
assert.equal(assembleStats([{source_id:'474332'}]).heardWorks,5)
assert.equal(findRecord(events,'489616').tracks[0].order,0)
assert.equal(findRecord(events,'489616').tracks[0].cover,true)

assert.deepEqual(songs.filter(s=>s.category==='special').map(s=>s.id),[3,193,196,924])
assert.equal(songs.filter(s=>s.album).length,86)
assert.equal(songs.filter(s=>s.category==='solo'&&s.album).length,55)
assert.ok(songs.filter(s=>['solo','character'].includes(s.category)).every(s=>s.byline))
assert.equal(findRecord(songs,'178').album.bonus,true)
assert.equal(findRecord(songs,'84').category,'character')

import {diary,groupKey,cover} from '../lib/diary.mjs'
const fixture=diary([christmas])
assert.equal(fixture.counts.get(85),2)
assert.equal(fixture.fresh.get(christmas.source_id).size,14)
assert.equal(diary(events).counts.get(98),26)
for(const id of [97,127,128,129,153,162,905,906])assert.equal(groupKey(findRecord(songs,String(id))),'bandori')
for(const id of [58,68,84,901,902,903,904,907])assert.equal(groupKey(findRecord(songs,String(id))),'rico')
const known=songs.filter(s=>s.category!=='unknown')
const catalog=diary(events)
for(const subset of [known,known.filter(s=>catalog.counts.has(s.id)),known.filter(cover),known.filter(s=>s.album)]){
 const sizes=['rico','bandori'].map(k=>subset.filter(s=>groupKey(s)===k).length)
 assert.equal(sizes[0]+sizes[1],subset.length)
 console.log('Rico / Bandori',sizes)
}
assert.equal(known.filter(s=>s.album&&groupKey(s)==='rico').length,60)
assert.equal(known.filter(s=>cover(s)&&groupKey(s)==='bandori').length,5)
assert.equal(known.filter(s=>cover(s)&&groupKey(s)==='rico').length,30)
assert.equal(events.filter(x=>x.setInfo?.author==='bandori.live').length,36)
assert.deepEqual(findRecord(events,'436800').tracks.slice(0,2).map(t=>t.id),[97,153])
const bw=findRecord(events,'433237')
assert.equal(bw.event_date,'2025-07-11')
assert.deepEqual(bw.tracks.map(x=>[x.order,x.id]),[52,86,82,80,81,68,142,118,143,83].map((id,i)=>[i+1,id]))
assert.equal(bw.tracks[3].title,'酩酊 Special Ver.')
assert.equal(diary([bw]).plays,10)
assert.equal(diary([bw]).counts.get(86),1)
assert.equal(diary([bw]).counts.has(24),false)

assert.deepEqual(findRecord(events,'471458').tracks.map(t=>[t.order,t.id]),[[6,118],[7,173],[8,908],[36,909]])
const guest=['471458','438901','427239','405617','405618'].map(id=>findRecord(events,id))
assert.equal(diary(guest).plays,19)
assert.equal(diary(guest).counts.get(118),3)
assert.equal(diary(guest).counts.get(914),2)
assert.equal(diary(guest).counts.get(195),undefined)
import {coverage,gaps,requestText,status} from '../lib/coverage.mjs'
const show=id=>findRecord(events,String(id))
const sample=[429407,405471,{...show(434751),setInfo:{partial:true},tracks:show(434751).tracks.slice(2)},405473,{...show(433237),tracks:undefined,setInfo:undefined}].map(x=>typeof x==="number"?show(x):x)
assert.deepEqual(coverage(sample),{full:1,missing:1,partial:1,none:1,unknown:1,covered:2,total:3})
assert.equal(coverage([show(405473)]).total,0)
assert.deepEqual(gaps(sample,'all',true).map(e=>e.source_id),['405471','434751'])
assert.equal(gaps(sample).length,3)
assert.equal(requestText([]),'')
assert.match(requestText(gaps(sample)),/M3 Daydreamin/)
assert(!requestText(gaps(sample)).includes('405473'))
assert.deepEqual(show(434751).tracks.map(t=>t.id),[154,155,143])
assert.deepEqual(show(448118).tracks.map(t=>t.id),[155,156,14,154])
assert.equal(show(448118).setInfo.versions[3],'A cappella')
for(const id of [434751,448118]){
 assert.equal(status(show(id)),'full')
 assert.ok(show(id).setInfo.attendeeOrder && !show(id).setInfo.unordered)
}
assert.equal(show(229142).event_date,'2020-01-13')
assert.equal(show(229142).tracks.length,19)
assert.equal(show(229142).setInfo.encore,17)
assert.equal(show(429493).event_date,'2025-05-31')
assert.deepEqual(events.filter(e=>e.title.includes('找不到次元')).map(e=>e.title),['找不到次元演唱会'])
assert.equal(show(429493).tracks[4].id,80)
assert.deepEqual(show(429407).tracks.map(t=>t.id),[118,154,143])
assert.equal(show(456367).setInfo.labels[3],'M11b')
assert.equal(show(455182).tracks[2].id,201)
assert.equal(show(424998).tracks[3].id,201)
assert.equal(show(463208).tracks.length,6)
assert.equal(diary([show(434751),show(448118)]).plays,7)

assert.deepEqual(show(434750).tracks.map(t=>t.id),[155,154,156])
assert.deepEqual(show(434749).tracks.map(t=>t.id),[154,155,156])
assert.deepEqual(show(405472).tracks.map(t=>t.id),[142,80,144,143])
assert.equal(show(434167).setInfo.encore,14)
assert.deepEqual(show(434167).tracks.filter(t=>t.cover).map(t=>t.id),[920,921])
assert.equal(diary([434167,434749,434750,405472].map(show)).plays,26)
assert.equal(songs.filter(s=>s.single).length,49)
assert.equal(songs.filter(s=>s.single&&s.album).length,15)
assert.deepEqual(songs.filter(s=>s.single?.title==='Windshifter').sort((a,b)=>a.single.track-b.single.track).map(s=>s.id),[118,120,119])
import {intervals,milestones} from '../lib/diary.mjs'
{
 const event=(id,date,...ids)=>({source_id:String(id),event_date:date,venue:'A&amp;B',tracks:ids.map(id=>({id}))})
 const records=[event(4,'2025-04-01',1,2),event(2,'2024-02-28',1,1),event(1,'2024-02-28',1),event(3,'2024-03-01',1,3)]
 const full=diary(records), m=milestones(records,full,full)
 assert.deepEqual(m.years,[{year:'2024',shows:3,fresh:2},{year:'2025',shows:1,fresh:1}])
 assert.equal(m.first.source_id,'1')
 assert.equal(m.venues[0][0],'A&B')
 assert.equal(m.venues[0][1].length,4)
 assert.deepEqual([...m.rare].sort(),[2,3])
 assert.deepEqual([...m.once].sort(),[2,3])
 assert.deepEqual([...milestones([records[0]],full,full).newSongs],[2])
 assert.equal(intervals(full.history.get(1)).longest.days,396)
 assert.equal(intervals(full.history.get(2)).latest,undefined)
 assert.equal(intervals(full.history.get(1).slice(0,3)).longest,null)
 assert.equal(intervals(full.history.get(1).slice(0,4)).latest.days,2)
}

assert.deepEqual(songs.filter(s=>s.single?.title==='Still Water').sort((a,b)=>a.single.track-b.single.track).map(s=>s.id),[183,188,187])
import {recapData} from '../lib/recap.mjs'
{
 const records=[434749,434750,434751,448118].map(show)
 const r=recapData(records,records,events,songs)
 assert.deepEqual([r.shows,r.plays,r.unique,r.fresh,r.top[0].count],[4,13,5,5,4])
 assert.equal(r.rico+r.bandori,r.plays)
 assert.equal(r.returnSong.days,74)
 assert.equal(JSON.stringify(r).includes('2025-'),false)
 const before={source_id:'a',event_date:'2024-12-31',tracks:[{id:118}]}
 const after={source_id:'b',event_date:'2025-01-02',tracks:[{id:118},{id:118},{id:97}]}
 const y=recapData([after],[after,before],[after,before],songs)
 assert.deepEqual([y.fresh,y.returnSong.days,y.rico,y.bandori],[1,2,2,1])
}
assert.equal(recapData([show(434749)],[show(434749)],events,songs).complete,1)

import {rankedSongs} from '../lib/diary.mjs'
const sampleRank=diary([{event_date:'2026-01-01',source_id:'a',tracks:[85,85,97,4,3].map(id=>({id}))},{event_date:'2026-02-01',source_id:'b',tracks:[{id:97},{id:4,excluded:true}]}])
assert.deepEqual(rankedSongs(songs,sampleRank).map(r=>[r.song.id,r.count,r.shows,r.rank]),[[97,2,2,1],[85,2,1,1],[3,1,1,3],[4,1,1,3]])
assert.deepEqual(rankedSongs(songs,sampleRank,'bandori').map(r=>r.song.id),[97])
assert.equal(rankedSongs(songs,catalog).reduce((n,row)=>n+row.count,0),catalog.plays)

const shares=rankedSongs(songs,sampleRank,'',null,'share',new Map([[97,10],[85,4],[3,2],[4,1]]))
assert.deepEqual(shares.map(r=>[r.song.id,r.rank]),[[4,1],[85,2],[3,2],[97,4]])

for(const [event,ids] of [[497853,[118,24,922,177,183,39,923]],[497854,[40,24,922,177,39,924,923]]]){
 const e=show(event)
 assert.deepEqual(e.tracks.map(x=>x.id),ids)
 assert.deepEqual(e.tracks.filter(x=>x.cover).map(x=>x.id),[922,923])
 assert.equal(e.setInfo.encore,13)
 assert.equal(e.setInfo.partial,true)
 assert.equal(e.tracks[5].order,12)
 assert(e.tracks.every(t=>e.setInfo.versions[t.order].startsWith("Orchestra Ver.")))
}

const noon=show(280076)
assert.equal(noon.tracks.find(x=>x.id===20).source,null)
assert(noon.tracks.find(x=>x.id===21).source.endsWith('1409056333047865345'))
assert(!noon.setInfo.partial&&!noon.setInfo.unordered)
assert.deepEqual(noon.tracks.map(x=>x.id),[24,26,63,20,67,68,925,64,926,39,21,81,91,37])
assert.deepEqual(show(280077).tracks.map(x=>x.id),[24,26,61,35,67,68,64,926,927,14,31,81,91,37])
for(const e of [noon,show(280077)]){
 assert.equal(e.setInfo.encore,12)
 assert.equal(e.tracks[12].title,'鬱くしき世界')
 assert.equal(diary([e]).plays,14)
 assert(e.setInfo.paper)
}
const reports=events.filter(e=>e.setInfo?.paper)
assert.equal(reports.length,43)
assert.equal(reports.filter(e=>e.setInfo.partial).length,15)
assert.equal(reports.filter(e=>e.manual).length,6)
assert.equal(diary(reports).plays,300)
assert.deepEqual(show(210678).tracks.filter(x=>x.id===51).map(x=>x.order),[1,6])
assert.deepEqual(show(214497).tracks.map(x=>x.order),[1,2,3,4,5,6,9])
assert.equal(show(239142).tracks[7].id,25)
assert.equal(show(239141).tracks[7].id,50)
assert.equal(show(296142).tracks.filter(x=>x.id===87).length,2)
assert(show(287214).setInfo.versions[4].includes('若井友希'))
assert.equal(show('paper-20201220').setInfo.afterTalk,'ドリームクライマー')
assert(!show('paper-20201220').tracks.some(x=>x.id===16))
assert(!show('paper-20211110').tracks.some(x=>x.id===81))
for(const id of [153084,162232,162233,195304,218255,312334,317865,323476,323477,323478,378639])assert(!show(id).tracks)
for(const id of [340540,340541])assert(show(id).setInfo.partial&&show(id).tracks.length===13)
assert.equal(show(434167).tracks.length,16)
assert.deepEqual(show(434167).tracks.filter(x=>x.id===86).map(x=>x.order),[11])

const witchPartTwo=findRecord(events,'492143')
assert.deepEqual(witchPartTwo.tracks.map(t=>t.id),[48])
assert.equal(witchPartTwo.setInfo.submittedSetlist,true)
assert.equal(assembleStats([witchPartTwo]).heardWorks,1)

const waseda=findRecord(events,'494479')
assert(!waseda.setInfo.partial)
assert(!waseda.setInfo.unordered)
assert.equal(waseda.tracks.length,1)
assert.equal(waseda.tracks[0].id,933)
assert.equal(waseda.tracks[0].cover,true)
assert.equal(assembleStats([waseda]).heardWorks,1)

import {discography} from '../lib/releases.mjs'
assert.equal(new Set(discography.map(r=>r.key)).size,29)
assert.equal(songs.filter(s=>s.releases?.length).length,120)
for(const {key,ids} of discography){
 const tracks=songs.flatMap(s=>s.releases.filter(r=>r.key===key).map(r=>[r.track,s.id]))
 assert.deepEqual(tracks.sort((a,b)=>a[0]-b[0]).map(t=>t[1]),ids,key)
}
assert.deepEqual(findRecord(songs,'52').releases.map(r=>r.track),[5,1])
assert.equal(findRecord(songs,'53').single.track,2)
assert.equal(findRecord(songs,'140').releases.length,3)

for(const id of [444328,444329,463468,481971])assert(show(id).setInfo.partial&&show(id).setInfo.anonymousReport)
assert.deepEqual(show(463468).tracks.map(t=>t.id),[167,168,169])
assert.deepEqual(show(481971).tracks.map(t=>t.id),[118])
assert.deepEqual(show(481971).setInfo.short,[1])
assert.deepEqual(findRecord(songs,'202').shows.map(x=>x.id).sort(),['444328','444329','453805'])
assert.equal(findRecord(songs,'151').title,'天球(そら)のMúsica')
assert.equal(findRecord(songs,'151').shows.length,13)
