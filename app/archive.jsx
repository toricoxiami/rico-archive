'use client'
import {displayText,venueName,venueOptions} from '../lib/venues.mjs'
import {indexDate} from '../lib/song-years.mjs'
import Calendar from './calendar'
import {validMonth,validDate} from '../lib/calendar.mjs'
import InkCat,{HomeCat} from './ink-cat'
import {useState,useEffect,useRef} from 'react'
import Bird from './bird'
import {History,Contribute,OpenSets} from './live-tools'
import {setLabels} from './gaps'
import {status} from '../lib/coverage.mjs'
import {Lookup,useGate} from './lookup'
import Feedback from './feedback'
import {Mark} from './journal'
import {Switch,useLang} from './lang'
import {sections,memberships,sectionFor,oldFilters} from '../lib/song-groups.mjs'
import {groupKey} from '../lib/diary.mjs'
import {discography} from '../lib/releases.mjs'
 const label=(c,t)=>({
 '角色歌曲':t('角色歌曲','キャラクターソング','Character songs'),
 '组合与企划':t('组合与企划','ユニット・企画','Groups & projects'),
 '合作演唱':t('合作演唱','コラボ楽曲','Collaborations'),
 '其他参与作品':t('其他参与作品','その他の参加曲','Other contributions'),
 '个人及其他翻唱':t('个人及其他翻唱','ソロ・その他のカバー','Solo & other covers'),
 rico:t('李子个人＋其他企划','佐々木李子＋その他の企画','Rico & other projects'),bandori:t('BanG Dream! · 三角初華','BanG Dream! · 三角初華','BanG Dream! · Uika Misumi'),'特殊':t('特殊','特殊','Special'),'翻唱':t('翻唱','カバー','Covers'),aveLive:t('Ave Mujica 专场','Ave Mujica 単独','Ave Mujica shows'),soloLive:t('个人专场','ワンマン','Solo shows'),sets:t('已收录歌单','セットリストあり','With setlists'),'个人名义':t('个人名义','ソロ','Solo'),'角色 / 企划':t('角色 / 企划','キャラクター・企画','Characters & projects'),'待确认':t('待确认','確認中','Under review')})[c]||c
function songLabel(song,t){
 return memberships(song).map(({name,title})=>[name,title].filter(Boolean).map(x=>label(x,t)).join(' › ')).join(' / ')
}
export function Header({active,offline=false,icon="/icon.svg"}){
 const {t}=useLang()

 const links=[['/',t("首页","ホーム","Home")],['/works',t("曲库","楽曲","Music")],['/appearances',t("出演","出演","Events")],['/ranking',t("演唱榜","歌唱ランキング","Live chart")],['/wiki',t("人物","プロフィール","Profile")]]
 const drawer=useRef(null)
 const title=t('站内目录','サイト内目次','Contents')
 const entries=[...links.slice(0,3),
  ['/appearances?view=month',t('月历','月間','Month')],
  ['/appearances?view=year',t('年度统计','年別集計','Years')],
  ...links.slice(3),['/stats',t("我的记录 ↗","マイ記録 ↗","My shows ↗")],
  ['/sources',t('资料来源','資料と出典','Sources')]]
 const index=<nav className="siteIndex" aria-label={title}>
  {entries.map(([url,label])=><a key={url} href={offline?'#'+url:url}
   onClick={()=>drawer.current?.close()}>{label}</a>)}
 </nav>
 return <><details className="indexRail" open><summary>{title}</summary>{index}</details>
 <dialog className="indexDrawer" ref={drawer} aria-label={title} onClick={e=>{if(e.target===drawer.current)drawer.current.close()}}>
  <div><button onClick={()=>drawer.current.close()} aria-label={t('关闭','閉じる','Close')}>×</button><strong>{title}</strong>{index}</div>
 </dialog>
 <header><button className="indexToggle" aria-haspopup="dialog" aria-label={title} onClick={()=>drawer.current.showModal()}>☰</button><a className="logo" href="/"><img alt="" width="32" height="32" src={icon}/> RICO <em>ARCHIVE</em></a><nav>{links.map(([url,name])=><a key={url} aria-current={active===url?'page':undefined} href={offline?'#'+url:url}>{name}</a>)}<Feedback/></nav><Switch/>{<a className="me" href="/stats">{t("我的记录 ↗","マイ記録 ↗","My shows ↗")}</a>}</header></>
}
export function Footer({offline=false}){
 const {t}=useLang()

 return <footer>RICO ARCHIVE 1.1.0　·　<a href="/sources">{t("非官方 · 资料协力与来源","非公式 · 資料協力・出典","Unofficial · Credits & sources")}</a>　<Feedback/><br/>Eventernote　·　MusicBrainz　·　Wikidata　{!offline&&<a href="/api">{t("开放 API ↗","公開 API ↗","Public API ↗")}</a>}</footer>
}
function dateStamp(entry,t){
 if(!entry)return ''
 const {date,basis}=entry
 if(basis==='recording')return date
 const name={
  single:t('单曲配信','シングル配信','Digital single'),
  album:t('按收录年份','収録盤の年','By release year'),
  video:t('视频公开','動画公開','Video published'),
  notice:t('公开资料','公開資料','Public notice'),
  stage:t('演出记录','公演記録','Performance'),
  show:t('站内最早演唱记录','当サイト最古の歌唱記録','Earliest show on file')
 }[basis]
 return name+' · '+date
}
function SongYears({songs,ascending,sort}){
 const {t}=useLang()
 const [limit,more]=useState(15)
 const buckets=new Map()
 for(const song of songs){
  const year=indexDate(song)?.date.slice(0,4)||''
  if(!buckets.has(year))buckets.set(year,[])
  buckets.get(year).push(song)
 }
 const direction=ascending?1:-1
 const years=[...buckets.keys()].sort((a,b)=>!a?1:!b?-1:direction*(Number(a)-Number(b)))
 if(!years.length)return null
 return <section className="songYears">
  <div className="switches">
   <strong>{t('年份索引','年代別索引','Year index')}</strong>
   <button aria-pressed={!ascending} onClick={()=>sort(false)}>{t('新到旧','新しい順','Newest first')}</button>
   <button aria-pressed={ascending} onClick={()=>sort(true)}>{t('旧到新','古い順','Oldest first')}</button>
  </div>
  {years.map((year,i)=>{
   const rows=buckets.get(year).sort((a,b)=>{
    const x=indexDate(a)?.date||'',y=indexDate(b)?.date||''
    return y.length-x.length||direction*x.localeCompare(y)
   })
   return <details key={year} open={i===0||songs.length<=15}>
    <summary>{year||t('年份待核实','年未確認','Year unknown')} <small>· {rows.length}</small></summary>
    {rows.slice(0,limit).map(x=><Row key={x.id} item={x} stamp={dateStamp(indexDate(x),t)}/>)}
    {rows.length>limit&&<button onClick={()=>more(n=>n+15)}>{t('查看更多','もっと見る','Show more')} · {limit}/{rows.length}</button>}
   </details>
  })}
 </section>
}
function Row({item:x,disc,stamp}){
 const {t}=useLang()
 const live=!!x.source_id
 if(live)return <a className="row" href={'/appearances/'+x.source_id}>
 <small>{validDate(x.event_date)?x.event_date.replaceAll('-','.'):t('日期待核实','日付未確認','Date unconfirmed')}</small><strong>{displayText(x.title)}</strong>
 <span>{x.tracks&&<small>SETLIST · {x.tracks.length}<br/></small>}{displayText(x.venue)||t("场馆待补","会場未確認","Venue unknown")}</span><b>↗</b></a>
 return <a className="row workRow" href={'/works/'+x.id}>
 <strong>{stamp&&<small className="songStamp">{stamp}</small>}{x.title}</strong>
 <span className="performer">{x.byline}</span>
 <span className="workKind">{memberships(x).map(g=>label(g.name,t)).join(" / ")}</span>
 <b aria-hidden="true">↗</b>
 {x.releases?.length>0&&<div className="workReleases">
 {x.releases.filter(r=>disc?r.key===disc.key:r===x.releases[0]).map(r=><span className="release" key={r.key}>{!disc&&r.title+' · '}{String(r.track).padStart(2,'0')}{r.bonus?' BONUS':''}</span>)}
 {!disc&&x.releases.length>1&&<small>+{x.releases.length-1}</small>}
 </div>}
 </a>
}
export function Home({songs,events,highlights,offline=false}){
 const {t}=useLang()

 const gate=useGate()
 const [day,setDay]=useState(''),[past,setPast]=useState(false),[limit,more]=useState(5)
 useEffect(()=>{setDay(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo'}).format(new Date()))},[])
 const future=events.filter(e=>e.event_date>=day).sort((a,b)=>a.event_date.localeCompare(b.event_date))
 const previous=events.filter(e=>e.event_date<day).sort((a,b)=>b.event_date.localeCompare(a.event_date))
 const rows=past?previous:future
 return <><section className="hero">
 <Bird/><HomeCat/>
 <div className="disc"><div>R<span>✦</span></div></div>
 <div className="copy"><small>THE MUSIC & LIVE ARCHIVE　 /　 VOL. 01</small>
 <h1>Rico <em>Sasaki</em></h1><h2>佐々木李子</h2>
 {offline?<><p>{t('在本机查看现场图鉴与年度回顾。','この端末で参加記録と年間まとめを見る。','Explore this device’s concert history and yearly recap.')}</p>
 <a className="button" href="/stats">{t('打开本机记录','この端末の記録','Open local records')} →</a></>:<>
 <p>{t('输入 Eventernote 用户名，查看你在现场听过的歌。','Eventernote のユーザー名で、りこちと過ごしたライブを振り返ろう。','Enter your Eventernote username to see the songs you heard live.')}</p>
 <Lookup gate={gate} home/>
 <small className="lookupNote">{t('只读查询公开活动，用户名会出现在结果网址中。','公開イベントを閲覧します。結果のURLにユーザー名が含まれます。','Read-only lookup. Your username appears in the results URL.')}<br/>{t('为减轻 Eventernote 的服务器负担，请勿频繁查询。','Eventernote の負荷軽減のため、短時間に何度も検索するのはお控えください。','Please avoid frequent searches to reduce the load on Eventernote.')}</small>
 <a href="/stats" className="manualLink">{t('手动记录与备份','手動記録・バックアップ','Manual records & backups')} →</a></>}
 </div></section>
 <section className="schedule">
 <div className="heading"><h2>{t('演出日程','出演スケジュール','Event calendar')}</h2><a href="/appearances">{t('全部活动','出演一覧','All events')} →</a></div>
 <div className="dates">{[t('即将举行','今後の予定','Upcoming'),t('过去演出','過去の出演','Past events')].map((name,i)=><button key={i} aria-pressed={past===!!i} onClick={()=>{setPast(!!i);more(5)}}>{name}</button>)}</div>
 <p aria-live="polite">{day&&!rows.length?t('暂无记录','該当する公演はありません','No events listed'):null}</p>
 {day&&rows.slice(0,limit).map(e=><Row key={e.source_id} item={e}/>)}
 {day&&limit<rows.length&&<button onClick={()=>more(limit+10)}>{t('查看更多','もっと見る','Show more')}</button>}
 <p><small>{t('日本时间 · 近期日程核对于 2026.12.30，请以主办方公告为准。','日本時間 · 直近の日程は 2026.12.30 に確認。最新情報は主催者の発表をご確認ください。','Japan time · Upcoming events checked 30 Dec 2026. Check with organizers for changes.')}</small></p>
 </section></>
}
const clean=x=>x.normalize('NFKC').replace(/[úÚ]/g,'u').toLowerCase().replace(/\s/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96))
export function Catalog({items,initial='',query='',live=false,initialView='list',initialMonth='',initialYear='',initialVenue='',initialOrder=''}){
 const [ascending,setAscending]=useState(initialOrder==='asc')
 const [view,setView]=useState(['month','year'].includes(initialView)?initialView:'list')
 const years=live?[...new Set(items.filter(x=>validDate(x.event_date)).map(x=>x.event_date.slice(0,4)))]:[]
 const [venue,setVenue]=useState(live&&typeof initialVenue==='string'&&initialVenue?initialVenue:'')
 const legacyYear=years.includes(initial)
 const [year,setYear]=useState(legacyYear?initial:years.includes(initialYear)?initialYear:'')
 const [month,setMonth]=useState(validMonth(initialMonth).startsWith(year)?validMonth(initialMonth):'')
 const [resetKey,reset]=useState(0)
 const {t}=useLang()

 const [filter,setFilter]=useState(legacyYear?'':!live&&Object.hasOwn(oldFilters,initial)?oldFilters[initial]:initial),[q,setQ]=useState(query)
 const active=live?null:sectionFor(filter)
 const group=x=>validDate(x.event_date)?x.event_date.slice(0,4):''
 const groups=new Map(live?[]:items.map(x=>[x,memberships(x)]))
 const options=live?['sets','aveLive','soloLive']:sections.map(([key])=>key)
 const disc=!live&&discography.find(r=>r.key===filter)
 const browsing=!live&&(filter==='releases'||!!disc)
 const term=clean(q)
 const keywordMatches=term?items.filter(x=>clean([x.title,live?displayText(x.title):null,x.alias,x.versionTitle,displayText(x.venue),x.event_date,live?null:songLabel(x,t),x.byline,x.releases?.map(r=>r.artist+' '+r.title).join(' '),x.credit,x.setInfo?.author,...(x.tracks||[]).map(v=>v.id===151?v.title+" 天球のMusica":v.title)].join(' ')).includes(term)):items
 const matches=live&&venue?keywordMatches.filter(e=>venueName(e)===venue):keywordMatches
 function inGroup(x,key){
   if(!key||(live&&group(x)===key))return true
   if(live)return ((key==='sets'&&x.tracks?.length||key==='aveLive'&&/Ave Mujica [0-9]+(th|st|nd|rd) LIVE/.test(x.title))||(key==='soloLive'&&(/ワンマン|one\s*man|ricorium/i.test(x.title)||x.setInfo?.solo)))
   return groups.get(x).some(g=>g.key===key||g.sub===key)||
     (key==='rico'&&x.category!=='unknown'&&groupKey(x)==='rico')||
     (key==='releases'&&x.releases?.length)||
     (key==='otherSolo'&&x.category==='solo'&&!x.album)||
     x.releases?.some(r=>r.key===key)
 }
 const inYear=year?matches.filter(x=>group(x)===year):matches
 const inType=live?matches.filter(x=>inGroup(x,filter)):[]
 const count=key=>inYear.reduce((n,x)=>inGroup(x,key)?n+1:n,0)
 const venueBase=live?keywordMatches.filter(e=>(!year||group(e)===year)&&inGroup(e,filter)):[]
 const venues=venueOptions(venueBase)
 const results=inYear.filter(x=>inGroup(x,filter))
 if(disc)results.sort((a,b)=>disc.ids.indexOf(a.id)-disc.ids.indexOf(b.id))
 function change(f,v,mode=view,period='',y=year,place=venue,asc=ascending){
 setAscending(asc)
 setVenue(place)
 setYear(y)
 setView(mode);setMonth(period)
 setFilter(f);setQ(v)
 const params=new URLSearchParams()
 if(!live&&asc)params.set('order','asc')
 if(live&&mode!=='list')params.set('view',mode)
 if(live&&place)params.set('venue',place)
 if(live&&y)params.set('year',y)
 if(live&&period)params.set('month',period)
 if(f)params.set('filter',f)
 if(v)params.set('q',v)
 history.replaceState(history.state,'',location.href.split('?')[0]+(params.size?'?'+params:''))
 }
 return <><small>{live?'LIVE HISTORY':'MUSIC LIBRARY'}</small><h1>{live?t("出演档案","出演アーカイブ","Event archive"):t("歌曲档案","楽曲アーカイブ","Song archive")}</h1>{live&&<OpenSets events={items} matches={inType} year={year} setCount={count('sets')} filter={filter} choose={f=>years.includes(f)?change(filter,q,view,'',f):change(f,q)}/>}
 <p>{live?t("包含已公布的未来日程。日期及场馆以活动来源为准。","発表済みの予定を含みます。日時と会場は各公演のページでご確認ください。","Includes announced dates. Check event pages for venue and date changes."):t("可按分类、作品或组合筛选，也可按专辑曲序浏览。跨分类歌曲在全部歌曲中只计一次。","作品やユニットで絞り込めます。複数のカテゴリーに属する曲も全曲一覧では1曲として数えます。","Filter by series or group. Songs in multiple categories count once in the full list.")}</p>
 {!live&&<div className="switches"><button aria-pressed={!browsing} onClick={()=>change('',q)}>{t('按歌曲','楽曲別','Songs')}</button><button aria-pressed={browsing} onClick={()=>change('releases',q)}>{t('按专辑 / CD','アルバム・CD別','Albums / CDs')}</button></div>}
 <div className={live?"controls liveFilters":"controls songFilters"}><input aria-label={t("搜索","検索","Search")} type="search" value={q} onChange={e=>change(filter,e.target.value)} placeholder={live?t("搜索活动、歌曲、日期或场馆","公演名・曲名・日付・会場","Event, song, date or venue"):t("搜索歌曲、发行作品或演唱名义","曲名・作品名・アーティスト","Song, release or artist")}/>
 <select aria-label={t("筛选","絞り込み","Filter")} value={active?.[0]??filter} onChange={e=>change(e.target.value,q)}>{browsing?<><option value="releases">{t('全部已收录歌曲','全収録曲','All released tracks')} · {count('releases')}</option>
 {Array.from(new Set(discography.map(r=>r.artist))).map(artist=><optgroup key={artist} label={artist}>
 {discography.filter(r=>r.artist===artist).sort((a,b)=>b.year-a.year).map(r=><option key={r.key} value={r.key}>{r.year} · {r.kind==='album'?t('专辑','アルバム','Album'):t('单曲','シングル','Single')} · {r.title} · {count(r.key)}</option>)}
 </optgroup>)}</>:<><option value="">{live?t("全部类型","全種類","All types"):t("全部分类","全カテゴリー","All categories")} · {count('')}</option>{options.map(o=><option key={o} value={o}>{label(live?o:sectionFor(o)[1],t)} · {count(o)}</option>)}{!live&&filter==='otherSolo'&&<option value="otherSolo">{t("个人名义 · 暂无专辑归属","ソロ・アルバム未登録","Solo · no album listed")}</option>}
 {!live&&filter==='rico'&&<option value="rico">{label('rico',t)}</option>}</>}</select>
 {live&&<select aria-label={t('全部年份','全年','All years')} value={year} onChange={e=>change(filter,q,view,'',e.target.value)}>
 <option value="">{t('全部年份','全年','All years')} · {inType.length}</option>
 {years.map(y=><option key={y} value={y}>{y} · {inType.filter(e=>group(e)===y).length}</option>)}
 </select>}
 {live&&<select aria-label={t("活动场馆","会場","Venue")} value={venue} onChange={e=>change(filter,q,view,'',year,e.target.value)}>
 <option value="">{t('全部场馆（含未确认）','全会場（未確認含む）','All venues incl. unknown')} · {venueBase.length}</option>
 {venue&&!venues.some(([name])=>name===venue)&&<option value={venue}>{t('当前场馆无匹配','該当公演なし','No venue matches')} · 0</option>}
 {venues.map(([name,n])=><option key={name} value={name}>{name} · {n}</option>)}
 </select>}
 {!!active?.[2].length&&<select aria-label={t('子分类','サブカテゴリー','Subcategory')} value={filter} onChange={e=>change(e.target.value,q)}>
 <option value={active[0]}>{t('全部子分类','すべてのサブカテゴリー','All subcategories')} · {count(active[0])}</option>
 {active[2].map(([key,name])=><option key={key} value={key}>{label(name,t)} · {count(key)}</option>)}
 </select>}
 <button onClick={()=>{reset(k=>k+1);change('','',view,'','','',false)}}>{t("重置","リセット","Reset")}</button></div><p aria-live="polite">{results.length} {t('条记录','件','results')}</p>
 {disc&&<h2>{disc.artist} · {disc.title}{disc.title==='紡ロジック Music Selection'?' (Type C)':''}</h2>}
 {live?<Calendar key={resetKey} criteria={JSON.stringify([filter,year,q,venue])} year={year} events={results} view={view} month={month} change={(mode,m)=>change(filter,q,mode,m)} Row={Row}/>:!browsing?<SongYears key={JSON.stringify([filter,q,ascending])} songs={results} ascending={ascending} sort={asc=>change(filter,q,view,month,year,venue,asc)}/>:results.map(x=><Row disc={disc} item={x} key={x.id}/>)}{!results.length&&<h2>{t("没有匹配的记录，试试更短的关键词。","一致する記録がありません。","No matches. Try a shorter search.")}</h2>}</>
}
export function Detail({item:x,prev,next}){
 const {t}=useLang()

 const indexed=!x.source_id&&indexDate(x)
 const live=!!x.source_id,base=live?'/appearances':'/works'
 return <article><a href={base}>← {live?t("全部出演","出演一覧","All events"):t("全部歌曲","楽曲一覧","All songs")}</a><p className="tag">{live?x.event_date:songLabel(x,t)}{live&&'　 /　#'+x.source_id}</p><h1>{live?displayText(x.title):x.title}</h1>{!live&&String(x.id)==="85"&&<InkCat/>}
 {x.byline&&<p>{x.byline}</p>}
 {x.category==='special'&&<p>{t('暂无发行版本','未リリース','Unreleased')}</p>}
 {x.releases?.map(r=><p key={r.key}><a className="release" href={'/works?filter='+encodeURIComponent(r.key)}>{r.year} · {r.artist} · {r.kind==='album'?'Album':'Single'} · {r.title} · {String(r.track).padStart(2,'0')}{r.bonus?' BONUS':''} ↗</a></p>)}
 {x.versionTitle&&<p>{t('其他版本','別バージョン','Other versions')}　<a href={x.versionSource}>{x.versionTitle} ↗</a></p>}
 {x.credit&&<p>{x.credit!==x.byline?x.credit:""}　<a href={x.reference}>{t("核查来源 ↗","出典 ↗","Source ↗")}</a></p>}
 {x.reason!=null&&<p>{[t('尚缺本人参与该版本的明确署名。','本人の参加を示すクレジットを確認中。','Her participation in this version is unconfirmed.'),t('尚未找到可靠的同名演唱记录。','本人の歌唱記録を確認中。','No reliable matching performance credit yet.'),t('仅有歌迷整理的演出记录。','ファンによる記録のみ。','Only a fan account is available.'),t('仍需确认正式曲名。','正式な曲名を確認中。','The official title is unconfirmed.')][x.reason]}</p>}
 {!live&&indexed&&!x.release_date?<><h2>{t('年份索引','年代別索引','Year index')}</h2>
 <p>{dateStamp(indexed,t)} {indexed.source&&indexed.source!==x.reference&&<a href={indexed.source}>{t("核查来源 ↗","出典 ↗","Source ↗")}</a>}</p></>:<>
 <h2>{live?t("活动场馆","会場","Venue"):t("录音首发日期","録音の初出日","First release of recording")}</h2><p>{live?displayText(x.venue)||t("暂无场馆资料","会場情報なし","Venue unavailable"):x.release_date||t("待核实","確認中","Unconfirmed")}</p></>}
 {live&&venueName(x)&&<p><a className="venueLink" href={'/appearances?venue='+encodeURIComponent(venueName(x))}>{t('查看这个场馆的全部出演','この会場の全公演','All events at this venue')} →</a></p>}
 {live&&!x.source_url?<small>{t('纸本活动记录 · 站内编号','紙面記録・サイト内ID','Print record · local ID')} {x.source_id}</small>:live?<a href={x.source_url}>{x.manual?t("官方公告","公式情報","Official listing"):t("查看 Eventernote 活动页 ↗","Eventernote で見る ↗","View on Eventernote ↗")}</a>:x.mbid?<a href={'https://musicbrainz.org/recording/'+x.mbid}>{t("MusicBrainz 同名录音参考 ↗","MusicBrainz 同名録音 ↗","Same-title recording on MusicBrainz ↗")}</a>:<p>{t("来源：整理曲目清单","出典：楽曲リスト","Source · Curated catalog")}</p>}
 <h2>{live?t("现场歌单","セットリスト","Setlist"):t("现场演唱记录","歌唱履歴","Live history")}</h2>{live&&<><p>{setLabels(t)[status(x)]}</p><Mark key={x.source_id} item={x}/></>}
 {x.tracks?<><p>{x.setInfo?.paper?<strong>{t("歌迷纸本资料 · 人工转录待复核","ファン資料・転記確認中","Fan publication · transcription under review")}　</strong>:x.setInfo?.submittedSetlist?<strong>{t("歌迷提供的歌单","ファン提供のセットリスト","Fan-submitted setlist")}　</strong>:x.setInfo?.anonymousReport&&!x.setInfo.torico&&<strong>{t("匿名现场记录","匿名の参加記録","Anonymous attendee report")}　</strong>}{x.setInfo?.torico&&<strong>{t('来自トリコ的 X 公开内容','トリコによる X の公開投稿より','From public X posts by torico')}{x.setInfo.transcribed&&t(' · 转录待复核',' · 転記・確認中',' · Transcription under review')}　</strong>}{x.setInfo?.author&&<strong>{x.setInfo.official?t('艺人发布','本人投稿','Artist post'):x.setInfo.author==='bandori.live'?t('歌单来源','出典','Setlist source'):t('歌迷记录','ファン記録','Fan report')} · {x.setInfo.author}{x.setInfo.transcribed&&t(" · 转录，原帖待复核"," · 転記・元投稿未照合"," · Transcribed, original post unchecked")}　</strong>}{x.setInfo.partial&&t('部分记录','一部のみ','Partial')} </p>
 {x.source_id==='200648'&&<p>{t('曲序及安可以 Animate Times 报道为准。','曲順とアンコールは Animate Times の記事で確認。','Order and encore verified against Animate Times.')}</p>}
 {x.source_id==='496712'&&<p><a href="https://sasakirico.lantis.jp/news/news-event/928/">{t('日期依据官方公告核定为 12/06。','公式日程で12/6と確認。','Official schedule confirms Dec 6.')} ↗</a></p>}
 {x.setInfo?.rehearsal&&<p>{t('彩排 · 不计入','リハ・対象外','Rehearsal · excluded')}　{x.setInfo.rehearsal.join(' / ')}</p>}<p>{x.setInfo.attendeeOrder?t('完整曲目和顺序由现场参加者补充，其他资料仅佐证部分曲目。','全曲目と曲順は参加者からの情報です。他の出典で確認できるのは一部の曲のみです。','An attendee supplied the full running order. Other sources confirm only part of the set.'):x.setInfo?.solo&&x.setInfo.playlist?t('曲序以演后记录为准，流媒体歌单可能缺曲或版本不同。','公演記録順。配信版は一部楽曲やバージョンが異なる場合があります。','Show order follows the concert report. Streaming versions may differ or omit songs.'):x.setInfo.unordered?t('曲序待核实，以下不代表演唱顺序。','曲順未確認。掲載順は演奏順ではありません。','Running order unverified.'):x.setInfo.localOrder?t('按本人参与顺序编号，非全场序号。','本人参加曲のみの連番です。','Numbered within Rico’s performances only.'):t('仅列本人参与曲目，保留全场曲序。','本人の参加曲のみ。番号は公演の曲順です。','Artist selections only. Numbers follow the full show.')} {x.setInfo.sourceTrack&&<span>{t('本人帖仅佐证《明日への風》，《百日の花》据歌迷回顾。','本人投稿は「明日への風」のみ。「百日の花」はファンの回顧記事による。','The artist post confirms only 明日への風. 百日の花 is from a fan retrospective.')}</span>} {x.tracks.some(v=>v.source)&&<a href={x.tracks.find(v=>v.source).source}>{t('来源','出典','Source')} ↗</a>}　{x.setInfo.more?.map(([url,name])=><a key={url} href={url}>　{name} ↗</a>)}{x.setInfo?.playlist&&<a target="_blank" rel="noopener noreferrer" href={x.setInfo.playlist}>Spotify ↗</a>}</p>{x.source_id==="428097"&&<p>{t("Spotify 缺 EN2。报道 M6 写作 PLOVE，按艺人歌单对应 PROVE。","Spotify は EN2 未収録。記事の M6「PLOVE」は公式プレイリストの PROVE に対応。","Spotify omits EN2. M6 is listed as PLOVE in the report and PROVE on the artist playlist.")}</p>} {x.setInfo.encoreUnclear&&<p>{t('安可范围待核实，仅列现有记录。','アンコールの範囲は確認中です。','Encore coverage remains under review.')}</p>}{x.setInfo.afterTalk&&<p>{t('演后谈（另列，不计入正篇）','アフタートーク（本編の集計外）','After-talk (outside main set)')} · {x.setInfo.afterTalk}</p>}{x.tracks.map(v=>typeof v.id==='string'?<div key={v.order} className='row'><small>{x.setInfo.unordered?'—':x.setInfo.labels?.[v.order]??'M'+v.order}</small><strong>{v.title}</strong>{v.cover&&<span>{label("翻唱",t)}</span>}{v.excluded&&<span>{t("一句 · 不计入","一節・対象外","Snippet · excluded")}</span>}{x.setInfo.short?.includes(v.order)&&<span>{t("短版","ショート","Short")}</span>}<span>{x.setInfo.versions?.[v.order]} {t('未关联 · 不计入图鉴','未連携・集計対象外','Unlinked · excluded')}</span></div>:<a className="row" key={v.order} href={'/works/'+v.id}><small>{x.setInfo?.unordered?'—':x.setInfo?.labels?.[v.order]??(x.setInfo?.encore!=null&&v.order>=x.setInfo.encore?'EN'+(v.order-x.setInfo.encore+1):'M'+v.order)}</small><strong>{v.title}</strong><span>{x.setInfo.versions?.[v.order]} {v.cover&&label("翻唱",t)} {v.excluded&&t("一句 · 不计入","一節・対象外","Snippet · excluded")} {x.setInfo.short?.includes(v.order)&&t("短版","ショート","Short")}</span></a>)}</>:x.shows?<History key={x.id} shows={x.shows}/>:live?null:<p>{t('暂无关联歌单。','関連記録なし。','No linked setlist yet.')}</p>}
 {live&&<Contribute key={x.id} event={x}/>}
 <a href="/stats">{t('我的现场','参加記録','My shows')} →</a>
 <section className="heading">{prev&&<a href={base+'/'+(prev.source_id||prev.id)}>{t("← 上一条","← 前へ","← Previous")}</a>}{next&&<a href={base+'/'+(next.source_id||next.id)}>{t("下一条 →","次へ →","Next →")}</a>}</section></article>
}
