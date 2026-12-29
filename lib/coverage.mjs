// Evidence for explicit overrides lives in Setlists.md. Do not infer from "LIVE" alone.
const noSinging=new Set('405473 438379 438380 438381 438382 457543 457547 454541 444935 447677 400530 400531 425632'.split(' '))
const performed=new Set('405469 405470 405471 405472 434750 434749 434751 448118 434167 429493 422392 455683 437003 437004 444328 444329 462731 463468'.split(' '))
export const releaseEvent=e=>/リリースイベント|リリイベ/.test(e.title)
export function status(e){
 if(e.tracks?.length)return e.setInfo?.partial?'partial':'full'
 if(noSinging.has(e.source_id))return 'none'
 if(performed.has(e.source_id))return 'missing'
 return 'unknown'
}
export const states=['full','missing','partial','none','unknown']
export function coverage(events){
 const bins={full:0,partial:0,missing:0,none:0,unknown:0}
 for(const e of events)bins[status(e)]++
 const covered=bins.full+bins.partial
 return {...bins,covered,total:covered+bins.missing}
}
export const needs=['missing','partial','unknown']
export function gaps(events,filter='all',release=false){
 return events.filter(e=>needs.includes(status(e))&&(filter==='all'||filter===status(e))&&(!release||releaseEvent(e)))
 .sort((a,b)=>needs.indexOf(status(a))-needs.indexOf(status(b))||b.event_date.localeCompare(a.event_date))
}
// Joint bills with the relevant artist segment documented. Keep source scope intact.
const segmentIds=new Set('497853 497854 485639 485638 485637 466980 467170 479431 462357 462447 443747 441100 420629 436801 436800 429384 405240 433239 433238 422372 413777 387710 384456 375201 362385 382759 382758 355324 333730'.split(' '))
export function personalChecklist(events){
 return events.filter(e=>!(status(e)==='partial'&&segmentIds.has(e.source_id)&&!e.setInfo?.encoreUnclear))
}
export function requestText(rows){
 if(!rows.length)return ''
 const labels={missing:'セットリストを探しています',partial:'一部のみ確認済み・不足分を探しています',unknown:'歌唱の有無から確認したいです'}
 const text=['佐々木李子さんのライブ記録を整理しています。以下の公演について、ご存じのものだけでも曲順や当時の投稿を教えていただけると嬉しいです。リハーサルと本番、昼夜の違いも分かれば助かります！']
 for(const k of needs){
  const subset=rows.filter(e=>status(e)===k)
  if(!subset.length)continue
  text.push('','【'+labels[k]+'】')
  for(const e of subset){
   text.push(e.event_date+'　'+e.title)
   if(e.venue&&!e.title.includes(e.venue))text.push('会場：'+e.venue)
   if(k==='partial')text.push('確認済み：'+e.tracks.map(t=>(e.setInfo?.unordered?'':(e.setInfo?.labels?.[t.order]??'M'+t.order)+' ')+t.title).join(' / '))
   if(/^\d+$/.test(e.source_id))text.push('https://www.eventernote.com/events/'+e.source_id)
  }
 }
 return text.join('\n').replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#039;',"'")
}
