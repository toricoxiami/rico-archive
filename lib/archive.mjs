import {works,appearances,artist} from './data.js'
export {artist}
// 110 is the decomposed Unicode spelling of 116 in the original catalog.
export const songs=works.filter(s=>s.id!==110)
export const events=[...appearances].sort((a,b)=>b.event_date.localeCompare(a.event_date))
export const snapshot='2026-12-01'
export const highlights=events.filter(e=>e.event_date>snapshot).reverse().slice(0,3)
export function findRecord(list,key){
 return list.find(x=>String(x.source_id??x.id)===(list===songs&&key==='110'?'116':key))
}