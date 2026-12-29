import fs from 'node:fs'
const file='data/ids.json'
const ids=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{songs:{},events:{}}
const read=f=>JSON.parse(fs.readFileSync('data/'+f))
function register(map,key){
 if(!Object.hasOwn(map,key)) map[key]=Math.max(0,...Object.values(map))+1
}
for(const s of read('songs.json').items)
 if(s.category!=='duplicate') register(ids.songs,s.title.trim())
for(const e of read('events.json').events)
 register(ids.events,e.source_id)
fs.writeFileSync(file,JSON.stringify(ids,null,2)+'\n')