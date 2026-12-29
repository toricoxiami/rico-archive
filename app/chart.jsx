'use client'
import {useState,useRef} from 'react'
import {useLang} from './lang'
import {Ranking} from './diary'
import {today} from '../lib/sets.mjs'
import {diary,eligible} from '../lib/diary.mjs'
import {coverage} from '../lib/coverage.mjs'

export default function Chart({events,songs}){
 const {t}=useLang(), [year,setYear]=useState(''), [song,setSong]=useState(null)
 const modal=useRef(null), cut=today()
 const sets=events.filter(e=>e.event_date<=cut&&e.tracks?.some(eligible))
 const years=[...new Set(sets.map(e=>e.event_date.slice(0,4)))].sort().reverse()
 const selected=sets.filter(e=>e.event_date.startsWith(year))
 const d=diary(selected), {partial}=coverage(selected)
 const shows=[...new Set(d.history.get(song?.id))].reverse()
 return <>
 <small>RICO ARCHIVE　/　LIVE SETLISTS</small>
<h1>{t('现场演唱榜','ライブ歌唱ランキング','Live performance chart')}</h1>
 <div className="chartTabs chartYears" role="group" aria-label={t('年份','年','Year')}>
 <strong>{t('年份','年','Year')}</strong>
 {['',...years].map(y=><button key={y} aria-pressed={year===y} onClick={()=>setYear(y)}>{y||t('全部年份','すべての年','All years')}</button>)}
 </div>
 <section className="recap metrics"><small>佐々木李子　/　{year||'ALL YEARS'}</small>
 <div>{[[selected.length,t('收录场次','収録公演','Shows')],[d.plays,t('演唱曲次','延べ曲数','Performances')],[d.counts.size,t('不同歌曲','楽曲数','Songs')]].map(([n,label])=><div key={label}><strong>{n}</strong>{label}</div>)}</div></section>
 <p>{t('仅统计档案中已确认的曲目，排除标记为片段的演唱。部分歌单场次','収録済みの楽曲のみ集計。断片は除外。一部のみ判明した公演','Only documented tracks count. Marked fragments are excluded. Partial setlists')} · {partial}　<a href="/appearances?filter=sets">{t('查看歌单','セットリスト','View setlists')} ↗</a></p>
 <Ranking key={year} archive songs={songs} d={d} stats={{}} open={s=>{setSong(s);modal.current.showModal()}}/>
 <dialog ref={modal} aria-label={song?.title}>
 <button className="closeDiary" aria-label={t('关闭','閉じる','Close')} onClick={()=>modal.current.close()}>×</button>
 {song&&<><h2><a href={'/works/'+song.id}>{song.title} ↗</a></h2>
 <p>{year||t('全部年份','すべての年','All years')} · {d.counts.get(song.id)} {t('次','回','plays')} · {shows.length} {t('场','公演','shows')}</p>
 {shows.map(e=><p key={e.source_id}><a href={'/appearances/'+e.source_id}>{e.event_date}　{e.title} ↗</a> ×{e.tracks.filter(x=>eligible(x)&&x.id===song.id).length}</p>)}</>}
 </dialog></>
}
