export const eligible=x=>!x.excluded&&typeof x.id==='number'
export const cover=s=>s.category==='cover'||[127,128,129].includes(s.id)
export function diary(events){
 const counts=new Map(), fresh=new Map(), history=new Map()
 const sorted=[...events].sort((a,b)=>a.event_date.localeCompare(b.event_date)||String(a.source_id).localeCompare(String(b.source_id),'en',{numeric:true}))
 let plays=0
 for(const e of sorted){
  const first=new Set()
  fresh.set(e.source_id,first)
  for(const x of e.tracks||[]){
   if(!eligible(x))continue
   if(!counts.has(x.id)){first.add(x.id);history.set(x.id,[])}
   counts.set(x.id,(counts.get(x.id)||0)+1)
   history.get(x.id).push(e)
   plays++
  }
 }
 return {counts,fresh,history,plays}
}
// Credit group is independent of album membership and cover status.
// 97/153 sumimi, 162 franchise theme, 905/906 Ave Mujica 0th covers.
const otherBandori=new Set([97,153,162,905,906])
export function groupKey(s){
 return s.category==='ave-mujica'||otherBandori.has(s.id)?'bandori':'rico'
}

// Use distinct dates for gaps, distinct shows for rarity and plays for listening counts.
export function intervals(history=[]){
 const dates=[...new Set(history.map(e=>e.event_date))].sort()
 const gaps=dates.slice(1).map((to,i)=>({from:dates[i],to,days:(Date.parse(to)-Date.parse(dates[i]))/86400000}))
 return {first:dates[0],last:dates.at(-1),latest:gaps.at(-1),longest:gaps.reduce((best,g)=>!best||g.days>best.days?g:best,null)}
}
export function milestones(selected,ever,all,songs=[]){
 const covers=new Set(songs.filter(cover).map(s=>s.id))
 const years=new Map(),venues=new Map(),newSongs=new Set(),rare=new Set(),once=new Set()
 const ordered=[...selected].sort((a,b)=>a.event_date.localeCompare(b.event_date)||String(a.source_id).localeCompare(String(b.source_id),'en',{numeric:true}))
 for(const e of ordered){
  const year=e.event_date.slice(0,4)
  const row=years.get(year)||{year,shows:0,fresh:0}
  row.shows++
  for(const id of ever.fresh.get(e.source_id)||[]){row.fresh++;newSongs.add(id)}
  years.set(year,row)
  if(e.venue){
   const venue=e.venue.replaceAll('&amp;','&').trim()
   const shows=venues.get(venue)||[]
   shows.push(e)
   venues.set(venue,shows)
  }
  for(const x of e.tracks||[]){
   if(!eligible(x))continue
   if(ever.counts.get(x.id)===1)once.add(x.id)
   const n=new Set(all.history.get(x.id)?.map(v=>v.source_id)).size
   if(n>0&&n<=3&&!covers.has(x.id))rare.add(x.id)
  }
 }
 return {first:ordered[0],years:[...years.values()],venues:[...venues].sort((a,b)=>b[1].length-a[1].length),newSongs,rare,once}
}

export function rankedSongs(songs,d,scope='',subset=null,order='plays',totals){
 const rows=[]
 for(const song of songs){
  const count=d.counts.get(song.id)
  if(!count||(scope&&groupKey(song)!==scope)||(subset&&!subset.has(song.id)))continue
  const history=d.history.get(song.id)
  const total=totals?.get(song.id)
  if(order==='share'&&!total)continue
  rows.push({song,count,total,shows:new Set(history.map(e=>e.source_id)).size,first:history[0].event_date,last:history.at(-1).event_date})
 }
 const value=r=>order==='share'?r.count/r.total:order==='first'?r.first:order==='last'?r.last:r.count
 rows.sort((a,b)=>(order==='share'?b.count*a.total-a.count*b.total||b.count-a.count:order==='plays'?b.count-a.count:value(a).localeCompare(value(b)))||b.shows-a.shows||a.song.id-b.song.id)
 let rank=0
 rows.forEach((row,i)=>{if(!i||value(row)!==value(rows[i-1]))rank=i+1;row.rank=rank})
 return rows
}
