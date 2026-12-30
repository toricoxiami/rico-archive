'use client'
import {useState,useEffect,useMemo,useRef} from 'react'
import {useLang} from './lang'
import {readRecords} from '../lib/backup.mjs'
import {calendarIndex,monthDays,shiftMonth,validMonth,validDate} from '../lib/calendar.mjs'
import {today} from '../lib/sets.mjs'
import {setLabels} from './gaps'
import {status} from '../lib/coverage.mjs'

export default function Calendar({events,year,criteria,view,month,change,Row}){
 const {lang,t}=useLang()
 const heading=useRef(null)
 const fromYear=useRef(false)
 useEffect(()=>{
  if(view==='month'&&fromYear.current){
   heading.current?.focus({preventScroll:true})
   heading.current?.scrollIntoView({block:'start'})
   fromYear.current=false
  }
 },[view])
 const [cut,setCut]=useState('')
 const [visits,setVisits]=useState(new Set())
 const [chosen,select]=useState('')
 const [personal,setPersonal]=useState(false)
 const [privateMonth,setPrivateMonth]=useState('')
 useEffect(()=>{setPrivateMonth('');select('')},[criteria])
 useEffect(()=>{
  function refresh(){
   setCut(today())
   try{setVisits(new Set(readRecords(localStorage)))}catch{setVisits(new Set())}
  }
  refresh()
  const names=['storage','pageshow','focus']
  names.forEach(n=>window.addEventListener(n,refresh))
  return ()=>names.forEach(n=>window.removeEventListener(n,refresh))
 },[])
 const visible=useMemo(()=>personal?events.filter(e=>validDate(e.event_date)&&e.event_date<=cut&&visits.has(String(e.source_id))):events,[personal,events,cut,visits])
 const {days,months,years,undated}=useMemo(()=>calendarIndex(visible,cut,visits),[visible,cut,visits])
 const choices=[...months.keys()].sort().reverse()
 const current=cut.slice(0,7)
 const key=(personal?privateMonth:month)||choices.find(m=>m<=current)||choices.at(-1)||current
 const dateLabel=(date,options)=>new Intl.DateTimeFormat(lang,{...options,timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'))
 const monthName=m=>dateLabel(m+'-01',{year:'numeric',month:'long'})
 const labels=setLabels(t)
 const shows=t('场次','公演数','Events'),dayCount=t('活动日','開催日数','Days')
 const sets=t('有歌单','セットリストあり','With setlists'),planned=t('未来日程','今後の予定','Upcoming')
 const mine=t('我去过','参加済み','Attended')
 const go=m=>{
  fromYear.current=view==='year'
  select('')
  if(personal)setPrivateMonth(m)
  change('month',personal?month:m)
 }
 const allowed=m=>validMonth(m)&&m.startsWith(year)
 const totals=row=><div className="calTotals">
  {[[shows,row?.shows],[dayCount,row?.days],[sets,row?.covered],[labels.partial,row?.partial],[planned,row?.future],[mine,row?.visits]].map(([name,n])=>
   <span key={name}>{name} <b>{n||0}</b></span>)}
 </div>
 const tabs=<><div className="switches calTabs">
 {[[ 'list',t('列表','一覧','List')],['month',t('月历','月間','Month')],['year',t('年度统计','年別集計','Years')]].map(([id,title])=>
 <button key={id} aria-pressed={view===id} onClick={()=>change(id,month)}>{title}</button>)}
 </div>
 {cut&&<div className="calScope">
 <button aria-pressed={personal} onClick={()=>{setPersonal(!personal);setPrivateMonth('');select('')}}>
 ★ {t('只看我去过的','参加した公演のみ','Only attended')}</button>
 {personal&&<span role="status">{mine} · {visible.length}</span>}
 </div>}</>
 if(!events.length)return tabs
 if(!visible.length)return <>{tabs}<p>{t('当前筛选下，本机没有到场记录。','この条件に一致する参加記録はこの端末にありません。','No attendance records on this device match the filters.')}</p></>
 if(view==='list')return <>{tabs}{visible.map(item=><Row item={item} key={item.source_id}/>)}</>
 if(!cut)return tabs
 const note=<p className="calNote">{undated.length>0&&<strong>{t("日期待核实，未计入日历","日付未確認・集計対象外","Unconfirmed dates excluded")} · {undated.length}　</strong>}{t('按档案日期统计，含已公布日程。部分歌单计入有歌单场次。★ 仅标记本机到场记录。','掲載日程には今後の予定も含みます。セトリありは一部収録を含みます。★ はこの端末の参加記録です。','Includes announced dates. Partial setlists count as documented. ★ marks attendance on this device.')}</p>
 if(view==='year')return <>{tabs}{note}
 <div className="calLegend">{t('每天场次','一日の公演数','Events per day')}
 {[0,1,2,3].map(i=><span key={i}><i data-density={i}/>{i===3?'3+':i}</span>)}</div>
 {[...years.keys()].sort().reverse().map(y=><section className="calYear" key={y}>
 <h2>{y}</h2>{totals(years.get(y))}
 <div className="calMonths">{Array.from({length:12},(_,i)=>{
  const m=y+'-'+String(i+1).padStart(2,'0'),row=months.get(m)
  const {offset,dates}=monthDays(m)
  return <button key={m} onClick={()=>go(m)} aria-label={monthName(m)+' · '+shows+' '+(row?.shows||0)+' · '+mine+' '+(row?.visits||0)}>
   {dateLabel(m+'-01',{month:'short'})} <b>{row?.shows||0}</b>{row?.visits?' ★':''}
   <span className="calHeat" aria-hidden="true">{dates.map((d,n)=>{
    const sessions=days.get(d)
    const total=sessions?.length||0
    return <i key={d} data-density={Math.min(3,total)} title={d+' · '+total}
      style={n===0?{gridColumnStart:offset+1}:undefined}>{sessions?.some(r=>r.attended)?'★':''}</i>
   })}</span>
  </button>
 })}</div></section>)}</>
 const {dates,offset}=monthDays(key)
 const available=dates.filter(d=>days.has(d))
 const day=available.includes(chosen)?chosen:available[0]
 function moveDate(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
  const buttons=Array.from(e.currentTarget.querySelectorAll('button'))
  const i=buttons.indexOf(e.target)
  if(i<0)return
  const next=({Home:0,End:buttons.length-1,ArrowLeft:i-1,ArrowRight:i+1})[e.key]
  if(typeof next!=='number')return
  e.preventDefault()
  if(buttons[next]){
   buttons[next].focus()
   select(available[next])
  }
 }
 return <>{tabs}<section className="calMonth">
 <div className="calSheet">
 <div className="calNav">
 <button disabled={!allowed(shiftMonth(key,-1))} aria-label={t('上月','前月','Previous month')} onClick={()=>go(shiftMonth(key,-1))}>‹</button>
 <h2 ref={heading} tabIndex={-1} aria-live="polite">{monthName(key)}</h2>
 <button disabled={!allowed(shiftMonth(key,1))} aria-label={t('下月','翌月','Next month')} onClick={()=>go(shiftMonth(key,1))}>›</button>
 </div>
 <div className="calJump"><select aria-label={t('跳转到月份','月を選択','Jump to month')} value={key} onChange={e=>go(e.target.value)}>
 {!months.has(key)&&<option value={key}>{monthName(key)}</option>}
 {choices.map(m=><option value={m} key={m}>{monthName(m)} · {months.get(m).shows}</option>)}
 </select><button disabled={!allowed(current)} onClick={()=>go(current)}>{t('本月','今月','This month')}</button></div>
 {totals(months.get(key))}
 <p className="calKeys" id="calendar-keys">{t('用左右方向键切换有出演的日期，Home 和 End 跳至首末日。','左右キーで開催日を移動、Home・End で最初・最後の開催日へ。','Use left and right arrows for event dates, Home and End for the first and last.')}</p>
 <div className="calGrid" aria-describedby="calendar-keys" role="group" aria-label={monthName(key)} onKeyDown={moveDate}>
 {dates.slice(0,7).map((_,i)=><b key={i}>{dateLabel('2024-01-'+String(7+i).padStart(2,'0'),{weekday:'short'})}</b>)}
 {dates.map((date,i)=>{
  const rows=days.get(date)||[],attended=rows.some(r=>r.attended)
  const style=i?undefined:{gridColumnStart:offset+1}
  return rows.length?<button key={date} style={style} tabIndex={date===day?0:-1} aria-current={date===cut?'date':undefined} aria-pressed={day===date}
   aria-label={date+' · '+shows+' '+rows.length+' · '+sets+' '+rows.filter(r=>r.event.tracks?.length).length+(attended?' · '+mine:'')} onClick={()=>select(date)}>
   <span>{i+1}</span><strong>{attended?'★ ':''}×{rows.length}</strong>
  </button>:<span key={date} style={style}>{i+1}</span>
 })}
 </div>{note}</div>
 <div className="calAgenda">
 {!day?<p role="status">{t('本月没有匹配的出演。','この月に該当する公演はありません。','No matching events this month.')}</p>:
 <div><h3 aria-live="polite">{day} · {days.get(day).length}</h3>
 {days.get(day).map(({event,attended})=><div key={event.source_id} className="calDetail">
 <b>{attended?'★ '+mine+' · ':''}{day>cut?planned:labels[status(event)]}</b>
 <Row item={event}/></div>)}</div>}
 </div></section></>
}
