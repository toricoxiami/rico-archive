import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {once} from 'node:events'
const server=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p','38679'],{stdio:['ignore','pipe','inherit']})
try{
 const base='http://127.0.0.1:38679'
 for(let i=0;i<60;i++){
 if(await fetch(base).catch(()=>null))break
 await new Promise(r=>setTimeout(r,250))
 }
 assert.match(await (await fetch(base+'/robots.txt')).text(),/^Disallow: \/$/m)
 const invalid=await fetch(base+'/api/v1/stats')
 assert.equal(invalid.status,400)
 assert.match(invalid.headers.get('cache-control'),/no-store/)
 assert.match(invalid.headers.get('x-robots-tag'),/noindex/)
 const home=await (await fetch(base)).text()
 assert(home.includes('请勿频繁查询'))
 for(const value of ['twitter:card','summary_large_image','og:image','https://riconotorico.live/rico-share.png','非公式ファンサイト'])assert(home.includes(value),value)
 const cover=await fetch(base+'/rico-share.png')
 assert.equal(cover.headers.get('content-type'),'image/png')
 const png=Buffer.from(await cover.arrayBuffer())
 assert.equal(png.readUInt32BE(16),1200)
 assert.equal(png.readUInt32BE(20),630)
 for(const [path,match] of Object.entries({'/':'Rico','/works?filter=solo':'歌曲档案','/works/110':'素晴らしき世界','/appearances?filter=2016':'出演档案','/appearances/72175':'オリオンスクエア','/ranking':'现场演唱榜','/stats':'MY RICO','/appearances/496712':'news-event/928','/appearances/340540':'来自トリコ的 X 公开内容','/appearances/290506':'Dance ver.','/appearances/valencia-2':'来自トリコ的 X 公开内容','/works/902':'下一個天亮','/appearances/387533':'Sweet Escape','/works/97':'Petrichor','/appearances/428097':'5qSftOthtCpwZIPZ4XGFRX','/appearances/419496':'7cwNLTjN0aAiHdcPLwXJf1','/appearances/463462':'Recollections','/appearances/463463':'Still Water','/appearances?filter=sets':'SETLIST','/appearances?q=PROVE':'RE;VERSI','/wiki':'秋田','/sources':'资料协力与来源','/api-doc':'/sources','/api/openapi.json':'/sources','/api/v1/works':'category','/api/v1/appearances':'source_id','/sitemap.xml':'/works/116'})){
 const r=await fetch(base+path)
 assert.match(r.headers.get('x-robots-tag'),/noindex/,path)
 if(!path.startsWith('/api/')&&!path.endsWith('.xml'))assert.match(await r.clone().text(),/name="robots" content="noindex, nofollow"/,path)
 if(path==='/'){
  const html=await r.clone().text()
  assert(html.includes('name="userId"')&&html.includes('查看统计')&&html.includes('docs.google.com/forms/d/e/'))
  assert(!html.includes('导入我的记录'))
 }
 if(path==='/stats')assert((await r.clone().text()).includes('<details class="localTools"'))
 assert.equal(r.status,200,path)
 if(path.startsWith('/api/v1/'))assert.match(r.headers.get('link')||'',/sources/)
 const body=await r.text()
 assert(body.includes(match),path)
 assert(!/https?:\/\/(?:www\.)?(?:x|twitter)\.com\/(?!(?:sasakirico|sasakiricostaff|anisama|boatracetoda)\/)\w+\/status\//i.test(body),'Fan citation in '+path)
 console.log('OK',path)
 }
 assert((await (await fetch(base+'/appearances/381461')).text()).includes('<small>M1</small>'))
 const noon=await (await fetch(base+'/appearances/280076')).text()
 assert(noon.includes('明日への風')&&noon.includes('百日の花')&&noon.includes('歌迷纸本资料')&&noon.includes('<small>M1</small>')&&noon.includes('<small>EN2</small><strong>鬱くしき世界</strong>'))
 const early=await (await fetch(base+'/appearances/paper-20160703')).text()
 assert(early.includes('仙台パルコ')&&early.includes('曲序待核实')&&!early.includes('<small>M1</small>'))
 const duet=await (await fetch(base+'/appearances/343071')).text()
 assert(duet.includes('北川理恵')&&duet.includes('部分记录')&&!duet.includes('<small>M1</small>'))
 assert(noon.includes('1409056333047865345'))
 const rico2=await (await fetch(base+'/appearances/229142')).text()
 assert(rico2.includes('<small>EN2</small><strong>手作りの歌</strong>')&&rico2.includes('<small>EN3</small><strong>Finale</strong>'))
 const hz=await (await fetch(base+'/appearances/429493')).text()
 assert(!hz.includes('找不到次元演唱会 Day2')&&hz.includes('<small>M5</small><strong>酩酊 Special Ver.</strong>'))
 const concert=await (await fetch(base+'/appearances/428097')).text()
 assert(concert.includes('<small>EN2</small><strong>まるでマトリョーシカ</strong>'))
 const kitten=await (await fetch(base+"/works/85")).text()
 assert.match(kitten,/<h1>My name is…<\/h1>/)
 assert.match(kitten,/class="inkCat"/)
 assert.match(kitten,/class="kittenBox"/)
 assert.doesNotMatch(await (await fetch(base+"/works/97")).text(),/class="inkCat"/)
 assert.equal((await fetch(base+'/works/no-such-song')).status,404)
}finally{server.kill()}
