export function compile(sets,events,songs){
 const seen=new Set()
 return sets.flatMap(({event,source,tracks,playlist,solo,encore,...info})=>{
 if(playlist && !/^https:\/\/open\.spotify\.com\/(embed\/)?playlist\/[A-Za-z0-9]+(\?.*)?$/.test(playlist))throw Error('Invalid Spotify URL')
 if(encore!=null&&(!Number.isInteger(encore)||!tracks.some(([n])=>n===encore)))throw Error('Invalid encore')
 
 if(info.more?.some(([url])=>new URL(url).protocol!=='https:'))throw Error('Invalid evidence link')
 const a=events.find(e=>e.source_id===event)
 if(!a||seen.has(event)||!Array.isArray(tracks)||!tracks.length||(!((info.paper===true||info.torico===true||info.anonymousReport===true)&&source==null)&&new URL(source).protocol!=='https:'))throw Error('Invalid event / URL: '+event)
 seen.add(event)
 let last=-1
 return tracks.map(([order,id])=>{
 if(!Number.isInteger(order)||order<=last||!(typeof id==='string'?id.trim()&&id.length<=120:id!==110&&songs.some(s=>s.id===id)))throw Error('Invalid order / song: '+order+' / '+id)
 last=order
 return {appearance_id:a.id,order,work_id:id,source,playlist,solo,encore,info,excluded:info.fragment?.includes(order)}
 })
 })
}
export function summary(events){
 const hits=new Map()
 for(const e of events)for(const x of e.tracks||[]){
 if(x.excluded||typeof x.id!=="number")continue; const song=hits.get(x.id)||{...x,count:0,first:e.event_date}
 song.first=[song.first,e.event_date].sort()[0]
 song.count++
 hits.set(x.id,song)
 }
 return [...hits.values()].sort((a,b)=>b.count-a.count)
}
export function today(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date())}