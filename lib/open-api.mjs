import {artist,events,songs,snapshot} from './archive.mjs'
import {origin} from './visibility.mjs'

// Explicit projections only. Never serialize archive records or attendance objects.
export const works=songs.map(({id,title,category,release_date})=>({id,title,category,release_date,url:origin+'/works/'+id}))
export const appearances=events.map(({source_id,event_date})=>({source_id,event_date,url:origin+'/appearances/'+source_id}))
export const profile={name_ja:artist.name_ja,name_zh:artist.name_zh,name_en:artist.name_en,url:origin+'/wiki'}
// No third-party setlist is approved for bulk redistribution yet.
const approved=new Set()
export const setlists=events.filter(e=>approved.has(e.source_id)).map(e=>({
 source_id:e.source_id,tracks:e.tracks.filter(t=>!t.excluded&&Number.isInteger(t.id)).map(t=>({order:t.order,work_id:t.id}))
}))
export function performances(id){
 return setlists.filter(s=>s.tracks.some(t=>t.work_id===id)).map(s=>s.source_id)
}
export const meta={version:'1.1.0-beta.1',snapshot,build:process.env.NEXT_PUBLIC_RICO_BUILD||'local',
 works:works.length,appearances:appearances.length,setlists:setlists.length,
 scope:'Index only. Empty setlists or performances do not imply no performances.',sources:origin+'/sources'}
export function json(value){
 if(value===undefined)return new Response(null,{status:404})
 const body=JSON.stringify(value)
 return new Response(body,{headers:{
  'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*',
  'Access-Control-Expose-Headers':'ETag, Link','Cache-Control':'public, max-age=300, s-maxage=3600, stale-while-revalidate=600',
  'Link':'</sources>; rel="describedby"'
 }})
}
