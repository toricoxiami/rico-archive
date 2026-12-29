'use client'
import {json as download} from './download'
import {useState} from 'react'
import {useLang} from './lang'
import {reviewBatch} from '../lib/maintenance.mjs'
import {status} from '../lib/coverage.mjs'
import {setLabels} from './gaps'

export default function Editor({events,songs}){
 const {t}=useLang()
 const [text,write]=useState(''),[results,review]=useState([]),[filter,choose]=useState('missing'),[query,search]=useState(''),[limit,more]=useState(8),[message,notify]=useState('')
 const issues={
  source:t('请提供 HTTPS 证据，X 请用原帖链接','HTTPSの出典またはXの投稿URLが必要です','Use an HTTPS source or X post URL'),
  flag:t('检查 full / partial / unordered 标记','区分を確認','Check full / partial / unordered'),
  event:t('未匹配活动，尝试只填日期或编号','公演が見つかりません。日付かIDで検索','No event. Try just a date or ID'),
  ambiguous:t('同日多场，请指定编号','複数候補。IDを指定','Multiple matches. Use an ID'),
  silent:t('档案标注无演唱，先核查','歌唱なし・要確認','Listed as non-singing'),
  track:t('有曲名未确认，可用 #曲库编号','曲名未確認。#楽曲IDで指定','Unknown song. Try #songID'),
  order:t('曲序重复、倒序或安可标注错误','曲順・アンコールを確認','Check positions and encore'),
  empty:t('缺少曲目','曲目が必要です','Missing tracks'),
  separate:t('独立数据源，需在原库核查','別データ・元の記録を確認','Separate dataset. Review at source'),
  duplicate:t('已有相同曲序','同じ曲順を収録済み','Same order on file'),
  conflict:t('有改动、缺曲或顺序不明，需人工复核','変更・欠落・曲順不明のため要確認','Changes, gaps or unknown order require review'),
  complete:t('已有完整记录，先核查','全曲収録済み・要確認','Complete set already on file'),
  batch:t('本批同一活动出现多次','同じ公演が複数あります','Event repeated in batch')
 }
 const labels=setLabels(t)
 const pending=events.filter(e=>(filter==='transcribed'?e.setInfo?.transcribed:status(e)===filter)&&[e.title,e.source_id,e.venue,e.event_date].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const name=id=>songs.find(s=>s.id===id)?.title??id??'—'
 const ok=results.filter(r=>!r.issues.length)
 function update(v){write(v);review([]);notify('')}
 function add(e){update([text.trim(),e.source_id+' |  | partial\n'].filter(Boolean).join('\n\n'))}
 function check(){
  try{review(reviewBatch(text,events,songs));notify('')}
  catch{review([]);notify(t('请检查输入格式','形式を確認してください','Check input format'))}
 }
 return <section className="maintenance">
 <h1>{t('资料维护 · 批量歌单','資料管理 · セットリスト一括入力','Maintenance · batch setlists')}</h1>
 <p>{t('仅在本机校验。私有草稿含原始证据，请勿公开分享。不会改动站点或个人记录。','端末内でのみ確認します。下書きには元の出典が含まれます。公開しないでください。','Local review only. Drafts include private source URLs. Do not share. No records are changed.')}</p>
 <details><summary>{t('待核查清单','要確認リスト','Review queue')} · {pending.length}</summary>
 <div className="controls"><select aria-label={t('状态','状態','Status')} value={filter} onChange={e=>{choose(e.target.value);more(8)}}>
 {['missing','partial','unknown','transcribed'].map(k=><option key={k} value={k}>{labels[k]||t('原帖待复核','原文未確認','Transcriptions')}</option>)}</select>
 <input type="search" value={query} onChange={e=>{search(e.target.value);more(8)}} placeholder={t('日期、活动编号、场馆','日付・公演ID・会場','Date, event ID or venue')}/></div>
 {pending.slice(0,limit).map(e=><button key={e.id} className="pick" onClick={()=>add(e)}>＋ {e.event_date} · #{e.source_id}　{e.title}</button>)}
 {pending.length>limit&&<button onClick={()=>more(limit+12)}>{t('更多','もっと見る','More')}</button>}
 </details>
 <p>{t('每场首行填活动编号或日期和场馆关键词、来源、完整度，用 | 分隔。每曲一行，场次间空一行。默认 partial，完整用 full，顺序未知用 unordered。','公演IDまたは日付と会場、出典、区分を | で区切ります。1行1曲、公演間は空行。partial は一部、full は全曲、unordered は曲順不明。','Header per show: ID or date and venue | source | full, partial (default) or unordered. One song per line. Blank line between shows.')}</p>
 <small>M1 · #154 · MJC · (short) · (a cappella) · (snippet) · ENCORE</small>
 <textarea aria-label={t('歌单草稿','セットリスト下書き','Draft setlists')} rows="10" spellCheck={false} autoComplete="off" value={text} onChange={e=>update(e.target.value)} placeholder={'2025/11/09 仙台 | https://example.org/report | full\n豪華絢爛祭\n詩をまく者\n想いのかけら（アカペラ）\nMJC'}/>
 <div className="controls"><button disabled={!text.trim()} onClick={check}>{t('校验与比对','照合する','Check & compare')}</button>
 <button disabled={!text.trim()} onClick={()=>download({format:'rico-private-1',text},'Rico-private-draft')}>{t('保存底稿','下書き保存','Save draft')}</button>
 <label>{t('读取底稿','下書きを追加','Append draft')} <input type="file" accept=".json" onChange={async e=>{
 const f=e.target.files[0];e.target.value=''
 try{const a=JSON.parse(await f.text());if(a.format!=='rico-private-1'||typeof a.text!=='string')throw Error()
 update([text.trim(),a.text].filter(Boolean).join('\n\n'))}catch{notify(t('底稿无效','下書きが無効です','Invalid draft'))}
 }}/></label></div>
 {results.length>0&&<p>{t('通过仅指格式及库内匹配，原始证据和授权仍需人工核查。','照合は形式と収録内容のみです。出典と許諾は別途確認してください。','Validation covers format and catalog matches only. Check evidence and permissions separately.')}</p>}
 <p role="status">{message||results.length>0&&t('通过','確認済み','Ready')+' '+ok.length+' / '+results.length}</p>
 {results.map(({row,current,candidates,issues:errors,diff,kind},i)=><article key={i}>
 <strong>{i+1} · {current?.event_date} {current?.title} {kind==='x'?'· X':kind==='web'?'· Web':''}</strong>
 <p>{errors.length?errors.map(k=>issues[k]).join(' · '):'✓ '+(current.tracks?t('补录','追記','Append'):t('新歌单','新規','New set'))}</p>
 {!current&&candidates.map(e=><p key={e.id}>#{e.source_id} {e.title}</p>)}
 {row.tracks.map(([n,id],j)=><div key={j}>M{n}　{name(id)} {typeof id==='number'?'#'+id:'⚠'} {row.encore===n?'ENCORE':''} {row.versions?.[n]} {row.short?.includes(n)?'SHORT':''} {row.fragment?.includes(n)?'SNIPPET':''}</div>)}
 {current?.tracks&&diff.map(([n,a,b])=><p key={n}>M{n}　{name(a)} → {name(b)}</p>)}
 </article>)}
 {results.length>0&&<button disabled={!ok.length} onClick={()=>download(ok.map(r=>r.row),'Rico-private-sets')}>{t('仅导出通过项','確認済みのみ出力','Export ready only')} · {ok.length}</button>}
 </section>
}
