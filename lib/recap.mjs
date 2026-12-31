import {eligible,rankedSongs,diary,groupKey,milestones} from './diary.mjs'
import {coverage} from './coverage.mjs'

// Only aggregate data is passed to the share renderer.
export function scopedEvents(rows,songs,scope){
 if(!scope)return rows
 const ids=new Set(songs.filter(s=>groupKey(s)===scope).map(s=>s.id))
 return rows.map(e=>({...e,tracks:(e.tracks||[]).filter(t=>eligible(t)&&ids.has(t.id))})).filter(e=>e.tracks.length)
}

export function recapData(selected,mine,past,songs,year="",scope=""){
 selected=scopedEvents(selected.filter(e=>!year||e.event_date.startsWith(year)),songs,scope)
 mine=scopedEvents(mine,songs,scope)
 const d=diary(selected),ever=diary(mine),all=diary(past)
 const facts=milestones(selected,ever,all,songs)
 const catalog=new Map(songs.map(s=>[s.id,s]))
 const period=year?diary(past.filter(e=>e.event_date.startsWith(year))):all
 const ranked=rankedSongs(songs,d,'',null,'plays',period.counts).map(({song,count,total,rank})=>({id:song.id,title:song.title,count,total,rank}))
 let bandori=0,returnSong=null
 for(const {id,title,count} of ranked){
  if(groupKey(catalog.get(id)||{})==='bandori')bandori+=count
  // A return belongs to the period in which the song was heard again.
  const ends=new Set(d.history.get(id).map(e=>e.event_date))
  const dates=[...new Set(ever.history.get(id).map(e=>e.event_date))]
  for(let i=1;i<dates.length;i++){
   if(!ends.has(dates[i]))continue
   const days=(Date.parse(dates[i])-Date.parse(dates[i-1]))/86400000
   if(!returnSong||days>returnSong.days)returnSong={title,days}
  }
 }
 const periods=new Map()
 if(year)for(let i=1;i<=12;i++)periods.set(String(i).padStart(2,'0'),0)
 for(const e of selected){
  const key=year?e.event_date.slice(5,7):e.event_date.slice(0,4)
  periods.set(key,(periods.get(key)||0)+(e.tracks||[]).filter(eligible).length)
 }
 const trend=Array.from(periods).sort(([a],[b])=>a.localeCompare(b))
 const firstSongs=rankedSongs(songs,d,'',facts.newSongs,'first').slice(0,3).map(x=>x.song.title)
 const {covered,total}=coverage(selected)
 const releases=new Map()
 for(const song of songs)for(const {key} of song.releases||[]){
  releases.set(key,(releases.get(key)??true)&&d.counts.has(song.id))
 }
 const shareTop=rankedSongs(songs,d,'',null,'share',period.counts).slice(0,10)
  .map(({song,count,total,rank})=>({title:song.title,count,total,rank}))
 return {scope,shareTop,trend,firstSongs,rareCount:facts.rare.size,complete:[...releases.values()].filter(Boolean).length,releaseCount:releases.size,shows:selected.length,plays:d.plays,unique:d.counts.size,fresh:facts.newSongs.size,
  top:ranked.slice(0,10).map(({title,count,total,rank})=>({title,count,total,rank})),bandori,rico:d.plays-bandori,
  rare:ranked.find(s=>facts.rare.has(s.id))?.title,venues:facts.venues.length,returnSong,covered,total}
}

export function shareText(r,year,lang){
 const note=r.scope?{
  zh:'仅统计歌单中有该范围曲目的 '+r.covered+' 场，含部分歌单。',
  ja:'対象曲の記録がある'+r.covered+'公演のみ集計（一部収録を含む）',
  en:'Based on '+r.covered+' matching setlists, including partial ones.',
  ko:'해당 곡이 기록된 '+r.covered+'회 공연만 집계했어요(일부 수록 포함).'
 }:r.total?{
  zh:'确认有演唱的 '+r.total+' 场中，'+r.covered+' 场有歌单记录，含部分收录。',
  ja:'歌唱が確認された'+r.total+'公演のうち、セトリの記録がある'+r.covered+'公演から集計（一部収録を含む）',
  en:'Setlists (including partial ones) cover '+r.covered+' of '+r.total+' shows with confirmed singing.',
  ko:'가창이 확인된 '+r.total+'회 공연 중 세트리스트가 기록된 '+r.covered+'회를 집계했어요(일부 수록 포함).'
 }:{
  zh:'暂无可供统计的歌单。',ja:'集計できるセトリはありません。',
  en:'No setlists available for this recap.',ko:'집계할 수 있는 세트리스트가 없어요.'
 }
 const footer='\n※'+(note[lang]||note.zh)+'\n\nhttps://riconotorico.live/\n#佐々木李子 #りこのトリコ #RICOARCHIVE'
 if(r.scope){
  const label=r.scope==='bandori'?'BanG Dream!':({ko:'리코 솔로＋기타 프로젝트',ja:'佐々木李子＋その他',zh:'李子个人＋其他企划',en:'Rico & other projects'})[lang]
  const summary={
   ko:(year?year+'년':'전체 기간')+' · '+label+'\n공연 '+r.shows+'회에서 '+r.unique+'곡을 총 '+r.plays+'번 들었어요. 처음 들은 곡은 '+r.fresh+'곡!',
   ja:(year?year+'年':'全期間')+'のライブ記録｜'+label+'\n'+r.shows+'公演で聴けたのは'+r.unique+'曲（延べ'+r.plays+'曲）。うち初めて聴いたのは'+r.fresh+'曲！',
   zh:(year||'历年')+' · '+label+'\n在 '+r.shows+' 场听到 '+r.unique+' 首歌，共 '+r.plays+' 曲次，其中 '+r.fresh+' 首是初听。',
   en:(year||'All years')+' · '+label+'\n'+r.shows+' shows, '+r.unique+' songs, '+r.plays+' plays and '+r.fresh+' first listens.'
  }
  return summary[lang]+footer
 }
 if(lang==='ja'&&year&&r.plays){
  const current=Number(year)===new Date(Date.now()+9*3600000).getUTCFullYear()
  const intro=year+'年、佐々木李子さんの歌声に会いに行った'+r.shows+'回の思い出。'
  const songs='会場で聴けたのは'+r.unique+'曲、延べ'+r.plays+'曲！'
  const first=r.fresh?'そのうち'+r.fresh+'曲は、'+(current?'今年':'その年')+'初めて生で聴けた曲でした。':''
  const end=(current?'来年':'次')+'はどんな曲に出会えるかな？🐦'
  const brief='歌唱'+r.total+'公演中'+r.covered+'公演のセトリ集計(一部含む)'
  const post=[intro,songs,first,end].filter(Boolean).join('\n')+footer.replace(note.ja,brief)
  // Conservative count for this fixed template, including the full URL.
  if([...post].reduce((n,c)=>n+(c.codePointAt(0)>4351?2:1),0)<=280)return post
  return post.replace('そのうち','').replace('生で聴けた曲でした。','生で聴けた曲！').replace('会場で','')
 }
 const body={
 ko:(year?year+'년':'전체 기간')+' · 사사키 리코 라이브 결산\n참여 행사 '+r.shows+'회, '+r.unique+'곡을 총 '+r.plays+'번 들었어요. 처음 들은 곡은 '+r.fresh+'곡!',
 ja:(year?year+'年':'これまで')+'のライブ記録\n佐々木李子さんのイベントに'+r.shows+'回参加。'+(r.plays?'聴けたのは'+r.unique+'曲（延べ'+r.plays+'曲）！\n'+(r.fresh?'初めて聴いた曲は'+r.fresh+'曲。':''):''),
 zh:(year||'历年')+' · 佐々木李子现场回顾\n参加 '+r.shows+' 场活动，共听到 '+r.plays+' 曲次、'+r.unique+' 首不同歌曲，其中 '+r.fresh+' 首是初听。',
 en:(year||'All years')+' · My Rico Sasaki recap\n'+r.shows+' events, '+r.plays+' plays, '+r.unique+' songs, '+r.fresh+' first listens.'
 }
 return (body[lang]||body.zh)+footer
}
