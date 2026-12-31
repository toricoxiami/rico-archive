import fs from 'node:fs'
import {analyticsRoute,publicPageview} from '../lib/analytics.mjs'
import assert from 'node:assert/strict'
const view=url=>publicPageview({type:'pageview',url})?.url
for(const path of ['/stats?userId=example','/api/v1/stats','/maintenance','/unknown','https://example.com/'])assert.equal(view(path),undefined)
assert.equal(view('/?userId=example#private'),'https://riconotorico.live/')
assert.equal(view('https://riconotorico.live/works/39?q=example'),'https://riconotorico.live/works/39')
assert.equal(analyticsRoute('/appearances/fc-20270214-1'),'/appearances/[id]')
assert.equal(publicPageview({type:'event',url:'/'}),null)
import {songs,events} from '../lib/archive.mjs'
const raw=JSON.parse(fs.readFileSync('data/sets.json','utf8'))
const web=JSON.stringify({events,songs})
const offline=fs.existsSync('RicoArchive.html')?fs.readFileSync('RicoArchive.html','utf8'):''
assert.equal(publicEntry({source:'https://x.com/example/status/123',info:{author:'Example'}}).source,null)
const tokens=new Set()
for(const row of raw){
 for(const [url,name] of [[row.source,row.author],...row.more||[]]){
  if(!url)continue
  assert.equal(publicEntry({source:url,info:{}}).source,url,"Unreviewed citation in tracked data")
  if(/(^|\.)(note\.com|home\.blog|pttweb\.cc)$/i.test(new URL(url).hostname)){
   tokens.add(url)
   if(name&&row.source===url)tokens.add(name)
  }
  const match=url.match(/^https:\/\/(?:www\.)?(?:x|twitter)\.com\/([^/]+)\/status\/(\d+)/i)
  if(!match||['sasakirico','sasakiricostaff','anisama','boatracetoda'].includes(match[1].toLowerCase()))continue
  tokens.add(match[1]);tokens.add(match[2])
  if(name)tokens.add(name.split(/ @| · /)[0])
 }
}
for(const token of tokens)if(token)for(const view of [web,offline])assert(!view.includes(token),'Private fan citation in public output')
assert(events.some(e=>e.setInfo?.torico))
console.log('Privacy checks passed for available outputs')

import {publicEntry} from '../lib/public-source.mjs'
const sample=publicEntry({source:'https://example.org/report',info:{author:'Example',more:[['https://example.org/report2','name']]}})
assert.equal(sample.source,null)
assert.equal(sample.info.author,undefined)
assert.deepEqual(sample.info.more,[])
assert(!events.some(e=>e.setInfo?.author&&!e.setInfo.official&&e.setInfo.author!=='bandori.live'))
