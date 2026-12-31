'use client'
import {Coverage,setLabels} from './gaps'
import {status} from '../lib/coverage.mjs'
import {useState,useRef} from 'react'
import {useLang} from './lang'
import {rankedSongs,diary,groupKey,eligible,cover,intervals,milestones} from '../lib/diary.mjs'
const pct=(a,b)=>b?(a*100/b).toFixed(1)+'%':'—'
export function Recap({selected,year}){
 const {t}=useLang(), d=diary(selected)
 return <section className="recap metrics"><small>MY RICO　/　{year||'ALL YEARS'}</small>
 <div>{[[selected.length,t('参加活动','参加公演','Events')],[d.plays,t('累计曲次','延べ曲数','Plays')],[d.counts.size,t('独立歌曲','楽曲数','Songs')]].map(([v,k])=><div key={k}><strong>{v}</strong>{k}</div>)}</div>
 </section>
}
export default function Diary({chartScope,chartView,year="",past,mine,selected,songs,remove,children}){
 const {t}=useLang()
 const [covers,C]=useState(false),[byRelease,setByRelease]=useState(false),[live,L]=useState(true),[unheard,U]=useState(false),[hide,H]=useState(false),[song,S]=useState(null),[only,O]=useState(true),[query,Q]=useState('')
 const dialog=useRef(null), all=diary(past), ever=diary(mine), d=diary(selected)
 const [never,N]=useState(false)
 const period=year?diary(past.filter(e=>e.event_date.startsWith(year))):all
 const stats=milestones(selected,ever,all,songs)
 const dates=intervals(ever.history.get(song?.id))
 const names={rico:t('李子个人＋其他企划','佐々木李子＋その他の企画','Rico & other projects'),bandori:t('BanG Dream! · 三角初華','BanG Dream! · 三角初華','BanG Dream! · Uika Misumi')}
 const keys=['rico','bandori']
 const coverLabel=t('翻唱','カバー','Cover')
 const releases=new Map()
 if(byRelease)for(const song of songs)for(const disc of song.releases||[])releases.set(disc.key,disc)
 const groups=byRelease?[...releases.keys()].sort((a,b)=>releases.get(b).year-releases.get(a).year):keys
 const pool=songs.filter(s=>s.category!=='unknown'&&(!live||all.counts.has(s.id))&&(byRelease?!!(s.album||s.single):!covers||cover(s)))
 const hits=pool.filter(s=>d.counts.has(s.id)).length
 const open=s=>{S(s);O(d.counts.has(s.id));dialog.current.showModal()}
 const appearances=(only?d:all).history.get(song?.id)||[]
 const heard=d.history.get(song?.id)||[]
 const [newOnly,setNewOnly]=useState(false)
 const [oldest,reverseOrder]=useState(false)
 const timeline=selected.filter(e=>(!hide||e.tracks?.length)&&(!newOnly||ever.fresh.get(e.source_id)?.size)).sort((a,b)=>(oldest?1:-1)*(a.event_date.localeCompare(b.event_date)||String(a.source_id).localeCompare(String(b.source_id),'en',{numeric:true})))
 const personal=new Set(selected.map(x=>x.source_id))
 const opts=(on,change,label)=><label><input type="checkbox" checked={on} onChange={e=>change(e.target.checked)}/> {label}</label>
 const eventLink=e=><a href={'/appearances/'+e.source_id}>{e.event_date}　{e.title} ↗</a>
 return <section className="diary">
 {selected.length>0&&<button className="timeJump" onClick={()=>document.getElementById('liveTimeline')?.focus()}>{t('查看现场时间轴','ライブ年表を見る','View timeline')} ↓</button>}
 <Ranking chartScope={chartScope} chartView={chartView} totals={period.counts} songs={songs} d={d} stats={stats} open={open}/>
 {children}
 <details className="chartExtra"><summary>{t('歌单覆盖与收录状态','セットリスト収録状況','Setlist coverage')}</summary><Coverage events={selected}/></details>
 <details className="chartExtra"><summary>{t('听歌图鉴','楽曲コレクション','Song collection')}　{hits} / {pool.length}　{pct(hits,pool.length)}</summary>
 <div className="switches">{[t('按企划','活動別','Projects'),t('专辑与单曲 CD','アルバム・シングルCD','Albums & singles')].map((x,i)=><button key={i} aria-pressed={byRelease===(i===1)} onClick={()=>setByRelease(i===1)}>{x}</button>)}</div>
 <div className="filters">{!byRelease&&opts(covers,C,t('只看翻唱','カバーのみ','Covers only'))}{opts(live,L,t('仅有现场记录','ライブ記録あり','Performed songs'))}{opts(unheard,v=>{U(v);N(false)},t('本期未听','期間中未聴','Unheard in period'))}{opts(never,v=>{N(v);U(false)},t('从未听过','一度も聴いていない','Never heard'))}
 <input type="search" value={query} onChange={e=>Q(e.target.value)} placeholder={t('搜索曲名或角色','曲名・役名','Song or role')}/></div>
 <p>{byRelease?t('按发行年份和曲序展示，同一首歌在图鉴总数中只计一次。取消「仅有现场记录」可查看所有收录曲。','発売年・曲順で表示。総数では重複曲を一度だけ集計します。「ライブ記録あり」を外すと全収録曲を表示します。','By release year and track. Totals count each song once. Turn off Performed songs to see all tracks.'):t('三角初華组包括 Ave Mujica、sumimi 和相关企划曲。其他角色曲归入李子个人组，翻唱按演唱身份归类。','三角初華には Ave Mujica、sumimi、関連曲を含みます。他のキャラクター曲は佐々木李子側に、カバーは歌唱名義で分類します。','Uika includes Ave Mujica, sumimi and related tracks. Other roles go under Rico. Covers follow the performing act.')}</p>
 <p>{t('听过的歌曲按所选年份统计，分母为当前范围内已确认的曲目。','聴いた曲は選択年で集計し、対象の確認済み楽曲を分母とします。','Progress compares the selected period with confirmed songs in this view.')}</p>
 {groups.map(k=>{
 const disc=releases.get(k),kind=disc?.kind
 const membership=s=>s.releases?.find(r=>r.key===k)
 const list=pool.filter(s=>disc?membership(s):groupKey(s)===k)
 if(!list.length)return null
 const n=list.filter(s=>d.counts.has(s.id)).length
 const shows=new Set(list.flatMap(s=>d.history.get(s.id)||[])).size
 const rows=list.filter(s=>(!never||!ever.counts.has(s.id))&&(!unheard||!d.counts.has(s.id))&&[s.title,s.byline,s.releases?.map(r=>r.title).join(' '),[97,153].includes(s.id)?'sumimi':'',s.category==='ave-mujica'?'Ave Mujica':''].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>disc?membership(a).track-membership(b).track:(d.counts.get(b.id)||0)-(d.counts.get(a.id)||0))
 if(!rows.length)return null
 return <details key={k} open={!!query||unheard||never||undefined}><summary><span>{disc?disc.year+' · '+(kind==='album'?t('专辑','アルバム','Album'):t('单曲 CD','シングルCD','Single'))+' · '+disc.title:names[k]}</span><small>{shows} {t('场','公演','shows')}</small><b>{n} / {list.length}　{pct(n,list.length)}</b><progress max={list.length} value={n}/></summary>
 <div className="songtiles">{rows.map(s=><button key={s.id} onClick={()=>open(s)}><span>{disc&&String(membership(s).track).padStart(2,'0')+'　'}{s.title}{cover(s)&&<small className="coverTag">{coverLabel}</small>}</span><b>{d.counts.has(s.id)?'×'+d.counts.get(s.id):ever.counts.has(s.id)?t('其他年份','別の年','Other years'):t('未听','未聴','—')}</b></button>)}</div></details>
 })}
 <div className="emptyFilter">{t('没有符合条件的歌曲','該当曲なし','No songs match')}</div>
 </details>
 <details className="journey"><summary>{t('专辑与单曲进度 · 历年累计','アルバム・シングルの累計','Albums & singles · All years')}</summary>
 {['album','single'].map(kind=>{
 const releases=new Map()
 for(const song of songs)for(const {title,kind:type} of song.releases||[]){
 if(type!==kind)continue
 const row=releases.get(title)||{title,count:0,hits:0}
 row.count++;if(ever.counts.has(song.id))row.hits++
 releases.set(title,row)
 }
 return <div className="release-progress" key={kind}>
 <h3>{kind==='album'?t('专辑','アルバム','Albums'):t('单曲 CD','シングルCD','CD singles')} · {t('历年累计','全期間','All years')}</h3>
 {[...releases.values()].map(r=><div key={r.title}><span>{r.title}</span><b>{r.hits} / {r.count}</b><progress aria-label={r.title} max={r.count} value={r.hits}/></div>)}
 </div>
 })}
 </details>
 {stats.years.length>0&&<details className="journey"><summary>{t('历年初听','年別の初聴','First listens by year')}</summary>
 {stats.years.map(y=><div className="yearline" key={y.year}><b>{y.year}</b><progress aria-label={String(y.year)} value={y.fresh} max={Math.max(1,...stats.years.map(r=>r.fresh))}/><span>{y.shows} {t('场','公演','shows')} · +{y.fresh} {t('首','曲','new')}</span></div>)}
 </details>}
 <dialog ref={dialog} aria-label={song?.title}><button className="closeDiary" onClick={()=>dialog.current.close()} aria-label={t('关闭','閉じる','Close')}>×</button>
 {song&&<><small>{names[groupKey(song)]}{cover(song)&&' · '+coverLabel}{song.byline&&' · '+song.byline}</small><h2>{song.title}</h2>{song.releases?.map(r=><p key={r.key}>{r.title} · #{r.track}</p>)}
 <a href={'/works/'+song.id}>{t('歌曲档案','楽曲情報','Song details')} ↗</a>
 <p>{t('全站累计','全期間','All plays')} ×{all.counts.get(song.id)||0}　{t('我听过','参加','My plays')} ×{heard.length}</p>
 {heard.length>0&&<p>{t('期内首次 / 最近','期間内の初回 / 直近','First / latest in period')}　{heard[0].event_date} → {heard.at(-1).event_date}</p>}
 {dates.first&&<section className="returns">
 <b>{t('全部参加记录','全参加履歴','All attended shows')}</b>
 <p>{t('初听','初聴','First heard')}　{dates.first}　·　{t('最近','直近','Latest')}　{dates.last}</p>
 {dates.latest&&<p>{t('最近两次相隔','直近の間隔','Latest gap')}　{dates.latest.days} {t('天','日','days')}</p>}
 {dates.longest&&<p>{t('最长再会间隔','最長の間隔','Longest gap')}　{dates.longest.days} {t('天','日','days')}<br/>{dates.longest.from} → {dates.longest.to}</p>}
 </section>}
 {opts(only,O,t('仅看所选期间已参加的场次','選択期間の参加公演のみ','Attended in period only'))}
 {[...new Set(appearances)].reverse().map(e=><p key={e.id}>{personal.has(e.source_id)&&'✓ '}{eventLink(e)} ×{e.tracks.filter(x=>eligible(x)&&x.id===song.id).length}</p>)}</>}</dialog>
 <h2 tabIndex={-1} id="liveTimeline">{t('我的现场时间轴','ライブ年表','My live timeline')}</h2>
 <div className="filters"><select aria-label={t('时间顺序','表示順','Order')} value={oldest?'asc':'desc'} onChange={e=>reverseOrder(e.target.value==='asc')}><option value="desc">{t('最近在前','新しい順','Newest first')}</option><option value="asc">{t('最早在前','古い順','Oldest first')}</option></select>
 {opts(newOnly,setNewOnly,t('只看有初听的场次','初めて聴いた曲がある公演のみ','Shows with first listens only'))}
 {opts(hide,H,t('隐藏暂无歌单的活动','セットリストなしを隠す','Hide missing setlists'))}</div>
 <p>{t('首次听到按全部参加记录推算，同日按活动编号排序。暂无歌单不代表没有演唱。','初めて聴いた曲は参加記録全体から推定し、同日の公演は公演ID順に集計します。セットリストが未収録でも、歌唱がなかったとは限りません。','First listens use all attended dates, then event ID. Missing setlists do not imply no songs.')}</p>
 {!timeline.length&&<p>{t('没有符合条件的活动','該当する公演はありません','No matching shows')}</p>}
 {timeline.map((e,i)=>{
 const first=ever.fresh.get(e.source_id), seen=new Set()
 const y=e.event_date.slice(0,4)
 return <div className="liveStep" key={e.source_id}>
 {timeline[i-1]?.event_date.slice(0,4)!==y&&<h3>{y} · {timeline.filter(a=>a.event_date.startsWith(y)).length} {t('场','公演','shows')}</h3>}
 <details><summary><time>{e.event_date}</time><small>{setLabels(t)[status(e)]}</small>
 {e.tracks?.length>0&&<small>{e.tracks.filter(eligible).length} {t('曲次','曲','plays')}</small>}
 {first.size>0&&<b>{t('首次听到','初聴','New')} +{first.size}</b>}<span className="showtitle">{e.title}</span></summary>
 <p>{e.venue}</p>
 {e.tracks?.map(x=>{const fresh=eligible(x)&&first.has(x.id)&&!seen.has(x.id);if(eligible(x))seen.add(x.id)
 return <div className="diaryTrack" key={x.order}>{e.setInfo?.unordered?'—':e.setInfo?.labels?.[x.order]??x.order}　{x.title} <small>{e.setInfo?.versions?.[x.order]}</small> {fresh&&<b>NEW</b>} {!eligible(x)&&t('不计入','対象外','Excluded')}</div>})}
 <div className="heading">{eventLink(e)}{remove&&<button onClick={()=>remove(e.source_id)}>{t('移除','削除','Remove')}</button>}</div></details></div>
 })}
 <p>{t('部分歌单来源','一部出典','Additional setlists')} · <a href="https://bandori.live/api">bandori.live ↗</a></p>
 </section>
}

export function Ranking({chartScope,songs,d,stats,open,totals,chartView,archive=false}){
 const {t}=useLang()
 const localScope=useState(''),[scope,group]=chartScope||localScope,[expanded,expand]=useState(false)
 const [view,mode]=chartView||['plays']
 const tabs=archive?[]:[['plays',t('听得最多','回数順','Most heard')],['share',t('听到占比','聴取率','Share heard')],['newSongs',t('首次听到','初聴','First listens')],['once',t('只听过一次','一度だけ','Only once')],['rare',t('少见演唱','レア曲','Rare songs')],['last',t('好久不见','久しぶり','Longest ago')]]
 const order=view==='share'?'share':view==='newSongs'?'first':view==='last'?'last':'plays'
 const rows=rankedSongs(songs,d,scope,stats[view],order,totals)
 const notes={
  share:t('听到占比 = 个人听到次数 ÷ 同期演唱次数。按实际占比从高到低排，占比相同并列。','聴取率は聴いた回数を同期間の歌唱回数で割った値です。高い順で、同率は同順位。','Your plays divided by performances in the same period. Highest share first, ties share a rank.'),
  plays:t('按所选期间的演唱次数排名，同次并列。同场重复演唱也计次。','選択期間の歌唱回数順。同数は同順位。同一公演での複数回も集計。','Ranked by plays in this period. Ties share a rank. Repeats count.'),
  newSongs:t('按首次听到的日期排列，对照全部参加记录。','参加記録全体で初めて聴いた日が早い順です。','First heard in this period, checked against all your records.'),
  once:t('全部参加记录中仅听过一次，且在所选期间。','全記録中で一度だけ聴いた曲。','Heard just once across all your records, in this period.'),
  rare:t('全站歌单中仅有 1–3 场演唱记录的歌曲，不含翻唱。','全公演の記録で歌唱が1〜3公演のみの曲（カバーを除く）。','Performed at only 1–3 documented shows, excluding covers.'),
  last:t('按所选期间最后听到的日期，从早到晚排列。','選択期間内で最後に聴いた日が古い順。','Oldest last listen first, within this period.')
 }
 return <section className="playChart">
 <div className="heading"><h2>{archive?t('演唱次数排行','歌唱回数順','Most performed'):t('现场听歌榜','ライブで聴いた曲','Live listening chart')}</h2>
 <select aria-label={t('榜单范围','対象','Chart scope')} value={scope} onChange={e=>{group(e.target.value);expand(false)}}>
 <option value="">{t('全部歌曲','すべて','All songs')}</option><option value="rico">{t('李子个人＋其他企划','佐々木李子＋その他','Rico & other projects')}</option><option value="bandori">BanG Dream!</option></select></div>
 {!archive&&<div className="chartTabs">{tabs.map(([key,name])=><button key={key} aria-pressed={view===key} onClick={()=>{mode(key);expand(false)}}>{name}</button>)}</div>}
 <p aria-live="polite">{rows.length} {t('首','曲','songs')} · {notes[view]}{totals&&t('右侧是个人听到的次数和场次，李子的演唱次数来自同期已收录歌单。','右側は聴いた回数と公演数。歌唱回数は同期間の収録済み公演から集計。','Your counts and shows are on the right. Rico’s totals use documented setlists for the same period.')}</p>
 {!rows.length&&<p>{d.plays?t('当前筛选下没有歌曲。','対象曲なし。','No matching songs.'):t('所选期间还没有可统计的歌单。','対象期間のセットリストがありません。','No eligible setlists for this period.')}</p>}
 <ol>{rows.slice(0,expanded?rows.length:10).map(r=><li key={r.song.id}>
 <button className="rankRow" onClick={()=>open(r.song)}>
 <span className="rankNo" data-top={r.rank<=3}>{String(r.rank).padStart(2,'0')}</span>
 <span className="rankMain"><strong>{r.song.title}</strong>
 {totals&&<span className="rankComparison">{t('李子演唱','歌唱','Rico performed')} {totals.get(r.song.id)} {t('次','回','times')} · {t('听到占比','聴取率','Share heard')} <b style={{color:'var(--wine)'}}>{pct(r.count,r.total)}</b></span>}
 {order==='plays'||order==='share'?<span className="rankBar"  aria-hidden="true"><i style={{width:order==='share'?pct(r.count,r.total):100*r.count/rows[0].count+'%'}}/></span>:<time>{order==='first'?r.first:r.last}</time>}</span>
 <span className="rankTotal"><b>{r.count}</b> {t('次','回','plays')}<span>{r.shows} {t('场','公演','shows')}</span></span>
 </button></li>)}</ol>
 {rows.length>10&&<button className="rankMore" aria-expanded={expanded} onClick={()=>expand(!expanded)}>{expanded?t('收起榜单 ↑','閉じる ↑','Show less ↑'):t('查看全部','すべて表示','Show all')+' ('+rows.length+') ↓'}</button>}
 </section>
}
