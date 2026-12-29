import {buildId} from './build-id.mjs'
import {build} from 'esbuild'
import fs from 'node:fs'
import {songs,events,highlights,artist} from '../lib/archive.mjs'
const icon='data:image/svg+xml;base64,'+fs.readFileSync('app/icon.svg').toString('base64')
const result=await build({entryPoints:['scripts/offline.jsx'],bundle:true,write:false,minify:true,jsx:'automatic',define:{'process.env.NEXT_PUBLIC_RICO_STAGE':JSON.stringify('public'),'process.env.NEXT_PUBLIC_RICO_BUILD':JSON.stringify(buildId()),'process.env.NODE_ENV':'"production"',ARCHIVE:JSON.stringify({songs,events,highlights,artist})}})
const js=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
fs.writeFileSync('RicoArchive.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="'+icon+'"><title>Rico Archive · 离线版</title><style>'+fs.readFileSync('app/globals.css','utf8')+'</style><body><div id="app"></div><script>'+js+'</script></body></html>')
if(process.argv.includes('--sync')){
 const target='../RicoArchive.html'
 if(fs.existsSync(target)&&!fs.readFileSync(target,'utf8').includes('<title>Rico Archive · 离线版</title>'))throw Error('Unexpected target: '+target)
 fs.copyFileSync('RicoArchive.html',target)
 if(!fs.readFileSync(target).equals(fs.readFileSync('RicoArchive.html')))throw Error('Offline copy mismatch')
}
console.log('RICO BUILD',buildId())
