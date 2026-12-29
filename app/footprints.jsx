'use client'
import {useLang} from './lang'
import {useState} from 'react'
import {releaseEvent} from '../lib/coverage.mjs'

const months=Array.from({length:12},(_,i)=>i+1)
const name=e=>e.title.replaceAll('&amp;','&').trim()
function summarize(rows,t){
 const events=new Map(),years=new Map()
 for(const e of rows){
  const [year,month]=e.event_date.split('-')
  if(!years.has(year))years.set(year,Array(13).fill(0))
  const counts=years.get(year)
  counts[0]++
  counts[Number(month)]++
  const title=name(e)
  const part=title.match(/[［【（(]?(昼公演|夜公演|[昼夜暁宵]の部|マチネ|ソワレ|第?[一二三四1-4１-４]部|[1-4１-４]回目|(?<=\d)[昼夜])[］】）)]?$/u)
  const label=part?title.slice(0,part.index).trim()||title:title
  const key=e.event_date+'|'+label+'|'+(part?'sessions':e.source_id)
  if(!events.has(key))events.set(key,{key,label,shows:[]})
  const tag=part?.[1]||''
  const day=/^(昼|マチネ)/.test(tag),night=/^(夜|ソワレ)/.test(tag)
  const order=day?1:night?2:Number(tag.normalize('NFKC').match(/\d/)?.[0])||['','一','二','三','四','暁','宵'].findIndex(c=>c&&tag.includes(c))
  events.get(key).shows.push({e,order,tag:day?t('昼场','昼','Matinee'):night?t('夜场','夜','Evening'):tag})
 }
 for(const item of events.values())item.shows.sort((a,b)=>a.order-b.order)
 return {events:[...events.values()].reverse(),years:[...years].reverse()}
}

export default function Footprints({selected,year}){
 const {t}=useLang(),[kind,setKind]=useState('')
 const [filter,setFilter]=useState(null)
 const types={release:t('发售活动','リリースイベント','Release events'),live:t('演出','ライブ','Live'),other:t('其他活动','その他','Other')}
 const type=e=>releaseEvent(e)?'release':e.kind==='live'?'live':'other'
 const rows=selected.filter(e=>!kind||type(e)===kind).sort((a,b)=>a.event_date.localeCompare(b.event_date))
 const {events,years}=summarize(rows,t)
 const period=filter?.year===year&&rows.some(e=>e.event_date.startsWith(filter.period))?filter.period:''
 const visible=period?events.filter(({shows})=>shows[0].e.event_date.startsWith(period)):events
 function cell(key,label,n){
  if(!n)return null
  const active=period===key
  return <button type="button" data-period={key} aria-pressed={active} aria-label={key+' · '+n+t(' 场',' 公演',n===1?' show':' shows')} onClick={()=>setFilter(active?null:{year,period:key})}>{label}</button>
 }
 const days=new Set(rows.map(e=>e.event_date)).size
 const stats=[[events.length,t('活动总计','イベント数','Events')],[rows.length,t('参加场次','参加公演','Shows')],[days,t('活动天数','参加日数','Days')]]
 const span=year||t('全部年份','全年','All years')
 return <section className="visits">
 <section className="recap metrics"><small>MY RICO　/　{span}</small><div>{stats.map(([v,k])=><div key={k}><strong>{v}</strong><small>{k}</small></div>)}</div></section>
 <div className="switches">{['',...Object.keys(types)].map(k=><button key={k} aria-pressed={kind===k} onClick={()=>{setKind(k);setFilter(null)}}>{types[k]||t('全部','すべて','All')} · {k?selected.filter(e=>type(e)===k).length:selected.length}</button>)}</div>
 {!rows.length?<p>{t('当前范围暂无参加记录。可在上方添加或导入。','該当する記録がありません。上から追加できます。','No visits here yet. Add or import records above.')}</p>:<>
 <h2>{t('每月场次','月別の参加公演','Events by month')}</h2>
 <table className="visitCalendar" aria-label={t('每月场次','月別の参加公演','Events by month')}>
 {years.map(([y,counts])=><tbody key={y}>
  <tr><th colSpan={4} scope="rowgroup">{cell(y,y+t('年','年',''),counts[0])}</th><td colSpan={8}>{cell(y,counts[0]+t(' 场',' 公演',counts[0]===1?' show':' shows'),counts[0])}</td></tr>
  <tr>{months.map(m=><th scope="col" key={m}>{m}</th>)}</tr>
  <tr>{months.map(m=><td key={m}>{cell(y+'-'+String(m).padStart(2,'0'),counts[m],counts[m])}</td>)}</tr>
 </tbody>)}
 </table>
 <div className="visitHeading"><h2 aria-live="polite">{t('参加活动','参加イベント','Events attended')}{period&&' · '+period}</h2>
 {period&&<button onClick={()=>setFilter(null)}>{t('显示全部','すべて表示','Show all')}</button>}</div>
 {visible.map(({key,label,shows})=>{
  const tags=shows.map(s=>s.tag).filter(Boolean).join(' · ')
  const heading=<><span>{label}</span>{tags&&<b>{tags}</b>}</>
  return shows.length===1?<a key={key} className="visitTitle" href={'/appearances/'+shows[0].e.source_id}>{heading}</a>:
   <div key={key} className="visitTitle">{heading}</div>
 })}
 </>}
 </section>
}
