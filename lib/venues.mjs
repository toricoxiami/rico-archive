// Decode only the entities present in the imported strings. Render as React text.
const entities={'&amp;':'&','&quot;':'"','&#39;':"'",'&lt;':'<','&gt;':'>'}
export const displayText=value=>String(value??'').replace(/&(?:amp|quot|#39|lt|gt);/g,k=>entities[k])
export function venueName(event){
 const name=displayText(event.venue).trim()
 if(!name||/^!|某所|未定|未発表|非公開|周辺$|^(Valencia|YouTube LIVE|TBD|TBA)$/i.test(name))return ''
 return name
}
export function venueOptions(events){
 const map=new Map(),seen=new Set()
 for(const e of events){
  const id=String(e.source_id),name=venueName(e)
  if(!name||seen.has(id))continue
  seen.add(id)
  map.set(name,(map.get(name)||0)+1)
 }
 return [...map].sort(([a,n],[b,m])=>m-n||(a<b?-1:a>b?1:0))
}