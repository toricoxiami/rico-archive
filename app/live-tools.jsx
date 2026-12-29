'use client'
import {useEffect,useState} from 'react'
import {useLang} from './lang'
import {intervals} from '../lib/diary.mjs'
import {readRecords} from '../lib/backup.mjs'
import {validDate} from '../lib/calendar.mjs'
import {today} from '../lib/sets.mjs'
import {GapList} from './gaps'
import Feedback from './feedback'

export function OpenSets({events,matches=events,filter,choose,year:selectedYear,setCount}){
 const {t}=useLang()
 const [cut,set]=useState('')
 useEffect(()=>set(today()),[])
 if(!cut)return null
 const past=matches.filter(e=>validDate(e.event_date)&&e.event_date<=cut)
 const years=new Map()
 for(const e of past){
  const year=e.event_date.slice(0,4)
  years.set(year,(years.get(year)||0)+1)
 }
 const max=Math.max(1,...years.values())
 return <>
 <div className="archiveTotals">
 <button aria-pressed={filter==='sets'} onClick={()=>choose(filter==='sets'?'':'sets')}>{t('有歌单','セットリストあり','With setlists')} · {setCount}</button>
 <details><summary>{t('历年出演','年別の出演','Events by year')} · {past.length}</summary>
 <small>{t('截至日本当地今天，点年份查看当年活动。','日本時間の本日まで。年を選ぶとその年の予定も表示します。','Through today in Japan. Select a year to include announced dates.')}</small>
 {[...years].map(([year,n])=><button key={year} aria-pressed={selectedYear===year} onClick={e=>{choose(year);e.currentTarget.closest('details').open=false}}>
 {year}<meter min={0} max={max} value={n}/><b>{n}</b></button>)}
 </details>
 </div>
 <GapList publicList events={events.filter(e=>validDate(e.event_date)&&e.event_date<=cut)}/>
 </>
}

export function Contribute({event}){
 const {t}=useLang(),[copied,set]=useState(''),[kind,pick]=useState(''),[manual,select]=useState('')
 const kinds=[t('曲目或曲序','曲目・曲順','Songs or order'),t('版本或合唱','編曲・共演者','Version or duet'),t('来源或其他纠错','出典・その他の訂正','Source or other correction')]
 const text=[...(kind?[kinds[Number(kind)]]:[]),event.event_date+' · '+event.title,(event.manual?'RICO ARCHIVE #':'Eventernote #')+event.source_id,
 t('补充或更正（曲序、版本、合唱）：','補足・訂正（曲順・編曲・共演者）：','Correction (order, arrangement, duet):'),
 t('公开来源或现场记录：','公開出典・現地記録：','Public source or firsthand notes:')].join('\n')
 return <details className="gapList"><summary>{t('补充歌单或纠错','セットリストの情報提供・訂正','Contribute or correct a setlist')}</summary>
 <p>{t('复制模板后粘贴到意见箱，补充资料再提交。默认匿名展示，审核后收录。请勿填写私人行程。','テンプレートをご意見フォームに貼り付け、追記して送信してください。確認後、原則匿名で掲載します。個人の行程は不要です。','Paste the template into the feedback form and add your notes. We review submissions and credit anonymously by default. Omit private travel details.')}</p>
 <label>{t('补充内容','情報の種類','Topic')} <select value={kind} onChange={e=>pick(e.target.value)}><option value="">{t('通用','指定なし','General')}</option>{kinds.map((k,i)=><option value={i} key={i}>{k}</option>)}</select></label>
 <textarea readOnly rows={5} aria-label={t('场次模板','公演テンプレート','Event template')} value={text} onFocus={e=>e.target.select()}/>
 <div className="controls"><button onClick={async e=>{const area=e.currentTarget.closest('details').querySelector('textarea');try{await navigator.clipboard.writeText(text);set(text);select('')}catch{set('');select(text);area.focus();area.select();area.setSelectionRange(0,text.length)}}}>{copied===text?t('已复制','コピー済み','Copied'):t('复制模板','コピー','Copy template')}</button><Feedback/></div>
 <span role="status">{manual===text&&t('模板已选中，请长按复制。','選択した文章を長押ししてコピーしてください。','Press and hold the selection to copy.')}</span>
 </details>
}

export function History({shows}){
 const {t}=useLang(),[mine,set]=useState([]),[year,choose]=useState('')
 useEffect(()=>{try{set(readRecords(localStorage))}catch{}},[])
 const [attended,limit]=useState(false)
 const rows=[...shows].sort((a,b)=>b.date.localeCompare(a.date)||a.order-b.order)

 const years=[...new Set(rows.map(x=>x.date.slice(0,4)))]
 const filtered=rows.filter(x=>!attended||mine.includes(x.id))
 const selected=filtered.filter(x=>x.date.startsWith(year))
 const dates=intervals(selected.map(x=>({event_date:x.date})))
 const gap=dates.longest
 return <section className="songHistory">
 {mine.length>0&&<label><input type="checkbox" checked={attended} onChange={e=>limit(e.target.checked)}/> {t('只看本机参加的场次','この端末で記録した公演のみ','Saved shows only')}</label>}
 {selected.length?<p>{t('最早收录','初回記録','First documented')} {dates.first}　{t('最近收录','最新記録','Latest')} {dates.last}</p>:<p>{t('没有符合条件的场次','該当する公演はありません','No matching shows')}</p>}
 {gap&&<p>{t('最长间隔','最長間隔','Longest gap')} {gap.days} {t('天','日','days')} · {gap.from} → {gap.to}</p>}
 <div className="chartTabs">{['',...years].map(y=><button key={y} aria-pressed={year===y} onClick={()=>choose(y)}>{y||t('全部','すべて','All')} · {filtered.filter(x=>x.date.startsWith(y)).length}</button>)}</div>
 <p>{selected.length} {t('曲次','回','plays')} · {new Set(selected.map(x=>x.id)).size} {t('场','公演','shows')} {mine.length>0&&t('　✓ 本机已参加','　✓ この端末の参加記録','　✓ Saved on this device')}</p>
 {selected.map(v=><a className="row" key={v.id+'-'+v.order} href={'/appearances/'+v.id}><div>{mine.includes(v.id)&&'✓ '}{v.date}　{v.title}
 {(v.version||v.short)&&<div><small>{v.version} {v.short&&t('短版','ショート','Short')}</small></div>}</div></a>)}
 </section>
}
