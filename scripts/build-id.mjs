import fs from 'node:fs'
import {createHash} from 'node:crypto'

// Identical on Windows and Linux, independent of the deployment hostname.
export function buildId(){
 const hash=createHash('sha256')
 const files=['app/icon.svg','package.json','package-lock.json','proxy.js','next.config.mjs','vercel.json','scripts/preview.mjs','scripts/offline.jsx','scripts/build-id.mjs']
 for(const root of ['app','lib','data']){
  for(const path of fs.readdirSync(root,{recursive:true})){
   const file=root+'/'+path.replaceAll('\\','/')
   if(fs.statSync(file).isFile() && /\.(jsx?|mjs|json|css)$/.test(file))files.push(file)
  }
 }
 for(const file of files.sort())hash.update(file+'\0'+fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')+'\0')
 return hash.digest('hex').slice(0,8)
}
