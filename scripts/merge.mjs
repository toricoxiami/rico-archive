import fs from 'node:fs'
import {events,songs} from '../lib/archive.mjs'
import {planMerge} from '../lib/maintenance.mjs'
const file='data/sets.json'
const original=fs.readFileSync(file,'utf8')
const input=JSON.parse(fs.readFileSync(process.argv[2],'utf8').replace(/^\uFEFF/,''))
const {out,changes}=planMerge(JSON.parse(original),input,events,songs)
for(const {event,before,after} of changes)console.log(event,before?.tracks.length??0,'→',after.tracks.length,after.partial?'partial':'full')
if(process.argv.includes('--apply')){
 const folder='.private-history/'+Date.now()
 fs.mkdirSync(folder,{recursive:true})
 fs.writeFileSync(folder+'/before.json',original,{flag:'wx'})
 fs.writeFileSync(folder+'/changes.json',JSON.stringify(changes,null,2)+'\n',{flag:'wx'})
 if(fs.readFileSync(file,'utf8')!==original)throw Error('Database changed. Recheck draft.')
 fs.writeFileSync(file+'.tmp',JSON.stringify(out,null,2)+'\n',{flag:'wx'})
 fs.renameSync(file+'.tmp',file)
 console.log('Applied. Local backup:',folder)
}else console.log('Preview only. No changes written.')
