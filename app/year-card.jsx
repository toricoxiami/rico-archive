'use client'
import {useEffect,useRef,useState} from 'react'
import {useLang} from './lang'
import {recapData,shareText} from '../lib/recap.mjs'

const sizes={portrait:[1080,1350],square:[1080,1080],wide:[1600,900]}
const colors={
 wine:['#56152b','#fff4dd','#f3ba94','#8f3549'],
 blue:['#102e67','#f2f8ff','#9ddaf5','#275395'],
 gold:['#fff8e7','#372719','#8b5715','#f3ddad'],
 reversi:['#121212','#ffffff','#dedede','#353535']
}
function scopeName(scope,t){
 return scope==='bandori'?'BanG Dream!':scope==='rico'?t('李子个人＋其他企划','佐々木李子＋その他','Rico & other projects'):t('全部歌曲','すべての曲','All songs')
}

function bird(c,x,y,body='white',detail='#29282e'){
 c.save();c.translate(x-60,y-65)
 c.lineCap='round';c.lineJoin='round'
 c.beginPath()
 for(const side of [-1,1]){
  const foot=60+13*side
  c.moveTo(foot,99);c.lineTo(foot,110);c.lineTo(foot+6*side,113)
  c.moveTo(foot,110);c.lineTo(foot-3*side,114)
 }
 c.strokeStyle='#fffaf3';c.lineWidth=5.2;c.stroke()
 c.strokeStyle='#18181b';c.lineWidth=3.6;c.stroke()
 c.fillStyle=detail;c.strokeStyle=body;c.lineWidth=1.4
 for(const side of [-1,1]){
  c.beginPath();c.ellipse(60+39*side,56,7,14,-side*.32,0,Math.PI*2);c.fill();c.stroke()
 }
 c.fillStyle=body;c.beginPath();c.moveTo(60,16)
 c.bezierCurveTo(39,16,22,40,22,69);c.bezierCurveTo(22,92,37,104,60,104)
 c.bezierCurveTo(83,104,98,92,98,69);c.bezierCurveTo(98,40,81,16,60,16);c.fill()
 c.fillStyle=detail
 for(const eye of [47,73]){c.beginPath();c.arc(eye,44,4.3,0,Math.PI*2);c.fill()}
 c.beginPath();c.moveTo(54,49);c.quadraticCurveTo(60,40,66,49);c.quadraticCurveTo(60,54,54,49);c.fill()
 c.restore()
}

function drawNickname(c,name,wide,tall,ink){
 const room=wide?184:296
 const max=wide?680:940
 c.save()
 c.textAlign='center'
 c.fillStyle=ink
 const font=size=>{c.font='600 '+size+'px system-ui,sans-serif'}
 const width=str=>c.measureText(str).width
 for(let size=wide?48:56;size>=36;size-=2){
  font(size)
  if(width(name)<=room){
   c.fillText(name,wide?367:550,(wide?180:162)+size*.33)
   c.restore()
   return
  }
 }
 // Reserve the strip above the totals for longer display names.
 const x=wide?400:530
 const bottom=wide?343:tall?342:290
 for(let size=wide?42:tall?50:38;size>=30;size-=2){
  font(size)
  if(width(name)<=max){
   c.fillText(name,x,bottom-6)
   c.restore()
   return
  }
 }
 const parts=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(name),s=>s.segment):Array.from(name)
 for(let size=tall?36:28;size>=22;size-=2){
  font(size)
  let first='',last='',split=0
  const half=Math.min(max,width(name)/2)
  for(const part of parts){
   if(!last&&width(first)<half&&width(first+part)<=max){first+=part;split++}
   else last+=part
  }
  if(width(last)>max&&size>22)continue
  if(width(last)>max){
   last=''
   for(const part of parts.slice(split)){
    if(width(last+part+'…')>max)break
    last+=part
   }
   last+='…'
  }
  c.fillText(first,x,bottom-size*1.12)
  c.fillText(last,x,bottom)
  break
 }
 c.restore()
}

export function paint(canvas,r,year,shape,theme,t,story=false,nickname=''){
 const [w,h]=sizes[shape],wide=shape==='wide',tall=shape==='portrait'
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d')
 const [bg,ink,accent,shade]=colors[theme]
 const grad=c.createLinearGradient(0,0,w,h)
 grad.addColorStop(0,shade);grad.addColorStop(.64,bg)
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 // Flatten before fading so the face and wings stay visible.
 const layer=canvas.ownerDocument?.createElement('canvas')
 if(layer){
  layer.width=layer.height=640
  const stamp=layer.getContext('2d')
  stamp.scale(5,5)
  bird(stamp,64,64,ink,theme==='gold'?'#fff8e7':'#050505')
  c.save()
  c.translate(w/2,h*(wide ? .5 : tall ? .555 : .625))
  c.rotate(Math.PI/4)
  const scale=Math.min(w,h)/85
  c.globalAlpha=theme==='gold'?.10:.08
  c.drawImage(layer,-64*scale,-64*scale,128*scale,128*scale)
  c.restore()
 }
 function text(value,x,y,size,max,color=ink,font='600',align='left'){
  c.fillStyle=color;c.textAlign=align
  c.font=font+' '+size+'px '+(font==='italic'?'Georgia,serif':'system-ui,sans-serif')
  let str=String(value)
  if(c.measureText(str).width>max&&size>=22){
   c.font=font+' '+Math.max(18,Math.ceil(size*.84))+'px system-ui,sans-serif'
  }
  if(c.measureText(str).width>max){
   const chars=Array.from(str)
   while(chars.length&&c.measureText(chars.join('')+'…').width>max)chars.pop()
   str=chars.join('')+'…'
  }
  c.fillText(str,x,y)
 }
 function rule(x,y,width){c.fillStyle=accent;c.globalAlpha=.45;c.fillRect(x,y,width,2);c.globalAlpha=1}
 // Grooved record and a small star cut into its label.
 c.font='600 36px system-ui,sans-serif'
 const longName=nickname&&c.measureText(nickname).width>(wide?184:296)
 const lift=longName?(wide?35:tall?48:82):0
 const cx=wide?637:910,cy=(wide?130:98)-lift,rad=wide?170:195
 c.save();c.translate(cx,cy)
 c.fillStyle='#151419';c.beginPath();c.arc(0,0,rad,0,Math.PI*2);c.fill()
 const mono=theme==='reversi'
 if(mono){c.strokeStyle='#c5c5c5';c.lineWidth=4;c.stroke();c.lineWidth=1.6}
 c.strokeStyle=mono?'#ffffff66':'#ffffff30'
 for(let i=rad*.4;i<rad;i+=6){c.beginPath();c.arc(0,0,i,0,Math.PI*2);c.stroke()}
 for(const angle of [.45,Math.PI+.45]){
  c.fillStyle=mono?'#ffffff30':'#ffffff15';c.beginPath();c.moveTo(0,0);c.arc(0,0,rad,angle,angle+.46);c.fill()
 }
 c.fillStyle=accent;c.beginPath();c.arc(0,0,rad*.36,0,Math.PI*2);c.fill()
 c.fillStyle=bg;c.beginPath()
 for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?9:38;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
 c.fill();c.restore()
 bird(c,wide?565:804,(wide?219:190)-lift)
 text('R I C O   /   A R C H I V E',60,70,25,450,accent)
 text(year||t('历年','全期間','All years'),54,wide?207:longName&&!tall?158:192,nickname&&wide?92:longName&&!tall?96:year?132:100,nickname?(wide?202:325):wide?410:600,ink,'italic')
 text(story?t('现场足迹','ライブの軌跡','LIVE JOURNEY'):t('我的现场回顾','ライブの記録','MY LIVE DIARY'),62,wide?274:longName?(tall?232:204):248,32,500,accent)
 if(nickname)drawNickname(c,nickname,wide,tall,ink)
 const x=60,width=wide?680:960,y=wide?360:tall?364:306
 rule(x,y,width)
 const labels=[t('活动','公演','Events'),t('累计曲次','延べ曲数','Plays'),t('不同歌曲','楽曲数','Songs'),t('首次听到','初聴','New')]
 ;[r.shows,r.plays,r.unique,r.fresh].forEach((v,i)=>{
  const left=x+width*i/4
  text(v,left,y+81,wide?59:67,width/4-6,ink,'italic')
  text(labels[i],left,y+124,wide?24:28,width/4-6,accent)
 })
 const bar=y+167
 if(r.scope){
  rule(x,bar,width)
  text(scopeName(r.scope,t),x,bar+53,30,width,accent)
 }else{
 c.fillStyle=shade;c.fillRect(x,bar,width,12)
 if(r.plays){c.fillStyle=ink;c.fillRect(x,bar,width,12);c.fillStyle=accent;c.fillRect(x,bar,width*r.rico/r.plays,12)}
 text(t('李子＋其他企划','ソロ＋他企画','Rico & projects')+'   '+r.rico,x,bar+53,26,width*.54,accent)
 text('BanG Dream!   '+r.bandori,x+width,bar+53,26,width*.46,ink,'600','right')
 }
 const right=wide?846:60,rw=wide?690:960,top=wide?90:tall?686:594,step=wide?79:tall?75:58
 if(story){
  const unit=wide?40:tall?38:29
  const peak=Math.max(1,...r.trend.map(([,n])=>n))
  const slot=rw/Math.max(1,r.trend.length)
  text(year?t('每月听到的曲次','月別に聴いた延べ曲数','Plays by month'):t('历年听到的曲次','年別に聴いた延べ曲数','Plays by year'),right,top,24,rw,accent)
  r.trend.forEach(([key,n],i)=>{
   const x=right+slot*(i+.5),base=top+unit*4.3,height=n/peak*unit*3
   c.fillStyle=n===peak?ink:accent
   c.fillRect(x-slot*.26,base-Math.max(2,height),slot*.52,Math.max(2,height))
   text(n,x,base-height-7,19,slot-3,ink,'600','center')
   text(key,x,base+24,18,slot-2,accent,'600','center')
  })
  text(t('首次听到','初めて聴いた曲','First listens')+'  ·  '+r.fresh,right,top+unit*6.7,22,rw,accent)
  text(r.firstSongs.join('  /  ')||'—',right,top+unit*7.8,25,rw)
  text(t('少见演唱','レア曲','Rare songs')+'  ·  '+r.rareCount,right,top+unit*9.1,22,rw,accent)
  text(r.rare||'—',right,top+unit*10.15,24,rw)
 }else{
 text(r.byShare?t('听到占比 TOP 10','聴けた割合 TOP 10','SHARE TOP 10'):'TOP  10',right,top,27,rw*.49,accent)
 text(t('听到 / 演唱　占比','聴取 / 歌唱　割合','Heard / live   Share'),right+rw,top,22,rw*.49,accent,'600','right')
 if(!r.top.length)text(t('暂无可统计曲目','集計できる曲はありません','No documented songs'),right,top+step,32,rw)
 r.top.forEach(({title,count,total,rank},i)=>{
  const baseline=top+step*(i+1)/2
  text(String(rank).padStart(2,'0'),right,baseline,22,48,accent,'italic')
  text(title,right+54,baseline,tall?27:22,rw-315)
  text(count+' / '+total,right+rw-112,baseline,22,135,ink,'600','right')
  text((count*100/total).toFixed(1)+'%',right+rw,baseline,22,103,accent,'600','right')
 })
 }
 const note=wide?590:tall?1138:946
 rule(right,note-44,rw)
 const special=r.returnSong
 text(special?t('最长再会间隔 ','最長の間隔 ','Longest gap ')+special.days+t(' 天',' 日',' days')+'   /   '+special.title:
 !story&&r.rare?t('少见演唱','レア曲','Rare live song')+'   /   '+r.rare:
 t('有歌单的活动','セットリストあり','Events with setlists')+'   /   '+r.covered,right,note,wide?26:28,rw)
 if(!story&&(wide||tall)&&special&&r.rare)text(t('少见演唱','レア曲','Rare live song')+'   /   '+r.rare,right,note+56,27,rw,accent)
 if(wide||tall){
  const left=wide?60:right
  const y=wide?698:1241
  if(!r.scope)text(t('期内集齐唱片','期間内に全曲聴いたCD','Releases completed in period')+'  '+r.complete+' / '+r.releaseCount,left,y,wide?27:25,wide?680:rw,accent)
 }
 rule(60,h-90,w-120)
 text(r.scope?t('仅统计歌单中含所选歌曲的场次','対象曲が記録された公演のみ集計','Only shows with matching documented songs'):t('歌单收录 / 已知有演唱','セトリ収録 / 歌唱確認済み','Setlists / known singing events')+'   ·   '+(r.total?r.covered+' / '+r.total:'—'),60,h-42,24,w-430,accent)
 text('riconotorico.live',w-60,h-42,24,300,ink,'600','right')
}

function ShareIntent({message,t}){
 const [approved,approve]=useState(false)
 const site='https://riconotorico.live/'
 const params=new URLSearchParams({text:message})
 return <div className="shareIntent">
 <label><input type="checkbox" checked={approved} onChange={e=>approve(e.target.checked)}/>
 {t('已核对上方统计文案和站点链接','上の投稿文とサイトのリンクを確認しました','I reviewed the caption and site link')} · {site}</label>
 <small>{t('打开时将文案和主页链接交给 X。图片需手动添加，不会自动发布。','開くと投稿文とトップページのリンクが X に渡ります。画像は手動で添付してください。自動投稿はされません。','Opening X sends the caption and homepage link to X. Attach the image manually. No automatic posting.')}</small>
 {approved&&<a target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" href={'https://x.com/intent/tweet?'+params}>{t('在 X 中编辑','X で投稿を編集する','Edit on X')} ↗</a>}
 </div>
}

export default function YearCard({cardName,chartScope,cardOpen,years,setYear,year,selected,mine,past,songs}){
 const {t,theme,lang}=useLang(),canvas=useRef(null)
 const [shape,setShape]=useState('portrait'),[open,toggle]=cardOpen,[scope,group]=chartScope
 const [mode,change]=useState('top'),[copied,copy]=useState('')
 const story=mode==='journey'
 const data=recapData(selected,mine,past,songs,year,scope)
 const r=mode==='share'?{...data,byShare:true,top:data.shareTop}:data
 const [manual,setManual]=useState('')
 const message=shareText(r,year,lang)
 const [nickname,setNickname]=cardName
 const image=useRef(null)
 useEffect(()=>{if(open&&canvas.current){
  paint(canvas.current,r,year,shape,theme,t,story,nickname.trim())
  image.current.src=canvas.current.toDataURL('image/png')
 }},[open,r,year,shape,theme,t,story,nickname])
 function save(){
  const a=document.createElement('a')
  a.href=image.current.src
  a.download='My-RICO-'+(year||'all')+'-'+(scope?scope+'-':'')+mode+'-'+shape+'.png'
  a.click()
 }
 return <section className="yearcard">
 <button aria-expanded={open} onClick={()=>toggle(!open)}>{year||t('全部年份','全期間','All years')} · {scopeName(scope,t)} · {t('回顾与分享卡','振り返りとシェアカード','Recap & share card')} {open?'−':'＋'}</button>
 {open&&<>
 <div className="filters">
 <select aria-label={t('分享年份','カードの年','Card year')} value={year} onChange={e=>setYear(e.target.value)}>
 <option value="">{t('全部年份','全期間','All years')}</option>{years.map(n=><option key={n}>{n}</option>)}</select>
 <select aria-label={t('分享歌曲范围','カードの対象曲','Card scope')} value={scope} onChange={e=>group(e.target.value)}>
 {['','rico','bandori'].map(k=><option key={k} value={k}>{scopeName(k,t)}</option>)}</select></div>
 {scope&&!r.shows?<p role="status">{t('所选年份的歌单中没有此范围的歌曲。','この期間に対象曲の記録はありません。','No matching songs recorded for this period.')}</p>:<>
 <label className="cardName">{t('分享卡昵称（留空不显示）','カードの表示名（空欄で非表示）','Name on card (leave blank to hide)')}<input value={nickname} onChange={e=>setNickname(e.target.value)} autoComplete="off"/></label>
 <div className="chartTabs"><button aria-pressed={mode==='top'} onClick={()=>change('top')}>TOP 10</button>
 <button aria-pressed={mode==='share'} onClick={()=>change('share')}>{t('最有缘分 · 听到占比','聴けた割合','Share heard')}</button>
 <button aria-pressed={story} onClick={()=>change('journey')}>{t('现场足迹','ライブの軌跡','Live journey')}</button></div>
 {story&&<p>{t('轨迹按已收录的曲次统计，0 也可能是歌单未收录。初听最多列三首，少见演唱仅计全站收录 1–3 场的歌曲，不含翻唱。','収録済みの曲数で集計。未収録で0になる場合があります。初めて聴いた曲は最大3曲、レア曲は全記録で1〜3公演の曲です（カバーを除く）。','Zero may mean missing setlists. Up to three first listens are shown. Rare songs appear at 1–3 documented shows and exclude covers.')}</p>}
 <div className="switches">{Object.keys(sizes).map((k,i)=><button key={k} aria-pressed={shape===k} onClick={()=>setShape(k)}>{[t('竖版','縦長','Portrait'),t('方形','正方形','Square'),t('横版','横長','Landscape')][i]} · {sizes[k].join('×')}</button>)}</div>
 <canvas hidden ref={canvas}/><img className="cardImage" ref={image} alt={t('分享卡预览','カードプレビュー','Card preview')}/>
 <button onClick={save}>{t('保存分享卡 PNG','PNG画像を保存','Save PNG')}</button>
 <small>{t('无法下载时，可长按上方原图保存。','ダウンロードできない場合は上の画像を長押しして保存してください。','If download fails, press and hold the image above to save it.')}</small>
 <p>{t('曲次按已收录歌单推算。再会间隔可跨年，计入再次听到的年份。','曲数は収録済みの公演から推定。年をまたぐ間隔は再び聴いた年に集計します。','Plays use documented setlists. Gaps count in the year you heard the song again.')}</p>
 <details><summary>{t('X 分享文案','X 用の投稿文','Caption for X')}</summary>
 <textarea style={{width:'100%'}} rows={8} readOnly aria-label={t('文案','投稿文','Caption')} onFocus={e=>e.target.select()} value={message}/>
 <button onClick={async e=>{const a=e.currentTarget.previousElementSibling;try{await navigator.clipboard.writeText(message);copy(message);setManual('')}catch{copy('');setManual(message);a.focus();a.select();a.setSelectionRange(0,message.length)}}}>{copied===message?t('已复制','コピーしました','Copied'):t('复制文案','コピーする','Copy text')}</button>
 <span role="status">{manual===message&&t('已选中文案，请长按复制。','投稿文を選択しました。長押ししてコピーしてください。','Text selected. Press and hold to copy.')}</span>
 <ShareIntent key={message} message={message} t={t}/></details>
 {!story&&<><p>{t('听到次数 / 同期收录演唱次数','聴いた回数 / 同じ期間に記録された歌唱回数','Heard / documented performances in this period')}</p>
 <ol>{r.top.map((s,i)=><li key={i} value={s.rank}>{s.title}　{s.count} / {s.total} · {(s.count*100/s.total).toFixed(1)}%</li>)}</ol></>}
 </>}
 </>}
 </section>
}
