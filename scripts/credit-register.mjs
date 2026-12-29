import fs from 'node:fs'
import {publicEntry} from '../lib/public-source.mjs'
const file='.private-history/credits.json'
const rows=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')):[]
const before=rows.length
for(const item of JSON.parse(fs.readFileSync('data/sets.json','utf8'))){
 const urls=[item.source,...(item.more||[]).map(([url])=>url)]
 for(const [index,url] of urls.entries()){
  if(!url||publicEntry({source:url,info:{}}).source)continue
  if(rows.some(r=>r.event===item.event&&r.evidence===url))continue
  rows.push({event:item.event,position:index,evidence:url,contributorCode:'',useScope:'unconfirmed',credit:'private',link:'private',approvedName:'',permissionRecord:'',confirmedOn:'',notes:''})
 }
}
if(rows.length>before){
 fs.mkdirSync('.private-history',{recursive:true})
 if(fs.existsSync(file))fs.copyFileSync(file,file+'.'+Date.now()+'.bak',fs.constants.COPYFILE_EXCL)
 fs.writeFileSync(file+'.tmp',JSON.stringify(rows,null,2)+'\n',{flag:'wx'})
 fs.renameSync(file+'.tmp',file)
}
console.log(rows.length,'private source records;',rows.length-before,'added. No change to publishing permissions.')
