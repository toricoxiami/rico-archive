'use client'
import {useState} from 'react'
import {useLang} from './lang'
import {personalChecklist,coverage,gaps,needs,requestText,states,status} from '../lib/coverage.mjs'

export function setLabels(t){
 return {
  full:t('已有歌单','収録済み','Documented'),
  missing:t('有演唱 · 待补','歌唱あり・未収録','Performed · missing'),
  partial:t('部分歌单','一部収録','Partial'),
  none:t('无演唱','歌唱なし','No singing'),
  unknown:t('演唱待确认','歌唱未確認','Singing unverified')
 }
}
export function Coverage({events}){
 const {t}=useLang(),c=coverage(events),names=setLabels(t)
 return <>
 <div className="coverage"><span>{t('歌单覆盖（含部分）','セットリスト（一部含む）','Setlists incl. partial')}　{c.covered} / {c.total}</span><b>{c.total?(100*c.covered/c.total).toFixed(1)+'%':'—'}</b></div>
 <progress value={c.covered} max={c.total||1}/>
 <dl className="setCounts">{states.map(k=><div key={k}><dt>{names[k]}</dt><dd>{c[k]}</dd></div>)}</dl>
 <p>{t('仅统计确认有演唱的活动。无演唱和待确认仍保留在参加记录中。','歌唱確認済みの公演のみで計算。歌唱なし・未確認も参加履歴に残ります。','Only confirmed singing events count toward coverage. All events stay in attendance history.')}</p>
 </>
}
export function GapList({events:input,publicList=false}){
 const events=publicList?input:personalChecklist(input)
 const {t}=useLang(),[filter,F]=useState(publicList?'missing':'all'),[release,R]=useState(false),[copied,C]=useState('')
 const names=setLabels(t),rows=gaps(events,filter,release),text=requestText(rows)
 function download(){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}))
  a.download='Rico-setlist-requests.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
 return <details className="gapList"><summary>{publicList?t('协力补全歌单','セットリスト募集','Help complete setlists'):t('我的缺失歌单清单','セットリスト確認リスト','My setlist checklist')} · {publicList?gaps(events).filter(e=>status(e)!=='unknown').length:gaps(events).length}</summary>
 {publicList?<p>{t('标题统计待补和部分收录的场次。点开活动即可补充或纠错。','件数は未収録と一部収録の合計です。各公演から情報提供できます。','Count includes missing and partial sets. Open an event to contribute.')}</p>:<p>{t('拼盘只核对李子及相关组合的演唱部分，其他艺人曲目缺失不计。日文询问稿只含所选活动，不含用户名。','合同公演は佐々木李子さんと参加ユニットの歌唱分のみ対象です。日本語の依頼文にユーザー名は含みません。','Joint shows only need Rico and her groups’ sets. Japanese draft excludes your username.')}</p>}
 <div className="controls"><select aria-label={t('清单状态','区分','Checklist status')} value={filter} onChange={e=>{F(e.target.value);C('')}}><option value="all">{t('全部待办','すべて','All open items')}</option>{needs.map(k=><option key={k} value={k}>{names[k]}</option>)}</select>
 <label><input type="checkbox" checked={release} onChange={e=>{R(e.target.checked);C('')}}/> {t('仅发售活动','リリイベのみ','Release events only')}</label></div>
 {!rows.length?<p>{t('当前筛选下没有待办。','該当なし','Nothing to check.')}</p>:<>
 <div className="controls"><button onClick={async()=>{try{await navigator.clipboard.writeText(text);C(text)}catch{C('manual')}}}>{copied===text?t('已复制','コピー済み','Copied'):t('复制日文询问稿','依頼文をコピー','Copy Japanese request')}</button>
 <button onClick={download}>{t('下载清单','リストを保存','Save checklist')} · TXT ({rows.length})</button></div>
 <details open={copied==='manual'}><summary>{t('预览或手动复制','依頼文を確認','Preview or copy manually')}</summary><textarea readOnly rows="7" value={text} onFocus={e=>e.target.select()} aria-label="日本語"/></details>
 {rows.map(e=><a className="gapRow" key={e.source_id} href={'/appearances/'+e.source_id}><small>{e.event_date} · {names[status(e)]}</small><span>{e.title} ↗</span></a>)}
 </>}
 </details>
}
