'use client'
import {useState,useEffect,useRef} from 'react'
import {useLang} from './lang'
import {plan,decode,readRecords,storeRecords,undoMerge,undoAvailable} from '../lib/backup.mjs'

export default function Transfer({ids,events,cut,set,clear,paste}){
 const {t}=useLang()
 const [files,stage]=useState([]),[notice,say]=useState(''),[text,type]=useState(''),[busy,wait]=useState(false)
 const [canUndo,allow]=useState(false),[error,fail]=useState(false)
 const panel=useRef(null)
 useEffect(()=>{try{allow(undoAvailable(localStorage))}catch{allow(false)}},[ids])
 const preview=plan(files,ids,events,cut)
 const active=new Map(events.filter(e=>e.event_date<=cut).map(e=>[e.source_id,e]))
 const held=ids.filter(id=>!active.has(id))
 useEffect(()=>{
  if(!paste)return
  panel.current.open=true
  type(paste.text)
  try{show([decode(paste.text)])}catch{invalid()}
  panel.current.scrollIntoView({block:'start'})
 },[paste])
 function invalid(){
  stage([]);fail(true);say(t('格式、版本或条数不符，未导入任何文件。请选择参加记录备份或保存的活动列表。','形式・バージョン・件数を確認してください。ファイルは追加されていません。','Invalid format, version or count. No files imported. Choose attendance backups or saved event lists.'))
 }
 function show(batch){stage(batch);say('');fail(false)}
 function problem(){fail(true);say(t('无法安全写入，请检查浏览器存储或先重新加载。','保存できません。ブラウザの設定を確認して再読み込みしてください。','Cannot save safely. Check browser storage and reload.'))}
 async function load(input){
  const picked=Array.from(input.files);input.value=''
  if(!picked.length)return
  wait(true);stage([]);say('')
  try{
   const batch=[]
   for(const f of picked)batch.push({...decode(await f.text(),f.name),name:f.name})
   show(batch)
  }catch{invalid()}finally{wait(false)}
 }
 function apply(){
  try{
   const current=readRecords(localStorage)
   if(JSON.stringify(current)!==JSON.stringify(ids)){
    set(current);return say(t('本机记录已变动，请重新核对预览。','記録が更新されました。プレビューを再確認してください。','Records changed. Review the refreshed preview.'))
   }
   const next=storeRecords(localStorage,[...current,...preview.added],true)
   set(next);clear();stage([]);type('');fail(false)
   say(t('合并完成，新增 ','追加完了 · 新規 ','Merged · added ')+preview.added.length)
  }catch{problem()}
 }
 function revert(){
  try{set(undoMerge(localStorage));clear();stage([]);fail(false);say(t('已撤销上次合并。','前回の追加を取り消しました。','Last merge undone.'))}catch{problem()}
 }
 return <details ref={panel} className="transfer">
 <summary>{t('跨设备迁移与恢复','端末間の移行・復元','Transfer & restore')} · {ids.length}</summary>
 <p>{t('在原设备点击「备份记录」，把 JSON 文件传到新设备后在这里选择。备份涵盖全部年份，仅含活动编号、格式、时间和条数。文件可透露行程，请私下保存。','移行元で「バックアップ」を押し、JSON を新しい端末に移して選択してください。全期間の公演ID、形式、日時、件数を含みます。参加履歴が分かるため大切に保管してください。','Choose Backup on the old device, transfer the JSON file privately and select it here. It contains all years’ event IDs, format, timestamp and count. IDs can reveal attendance.')}</p>
 <p>{t('可同时选择多份新旧备份或活动列表 HTML。仅在本机处理，合并不删除已有记录。','旧形式を含む複数のバックアップや公演一覧HTMLに対応。端末内で処理し、既存の記録を残します。','Select multiple new or legacy backups or event-list HTML files. Processing stays local. Merging keeps existing records.')}</p>
 {held.length>0&&<p>{t('保留但未统计的编号','集計対象外の保管ID','Retained outside statistics')} · {held.join(', ')}</p>}
 <label>{t('选择备份或活动列表','ファイルを選択','Choose files')} <input type="file" accept=".json,.html,.htm,.txt" multiple disabled={busy} onChange={e=>load(e.target)}/></label>
 <details><summary>{t('粘贴备份内容','バックアップを貼り付け','Paste backup')}</summary>
 <textarea aria-label={t('备份 JSON','バックアップJSON','Backup JSON')} rows={4} value={text} onChange={e=>{type(e.target.value);stage([]);say('')}} disabled={busy}/>
 <button disabled={busy||!text.trim()} onClick={()=>{try{show([decode(text)])}catch{invalid()}}}>{t('预览','プレビュー','Preview')}</button></details>
 {busy&&<p>{t('正在读取…','読み込み中…','Reading…')}</p>}
 {files.length>0&&<section className="merge-preview">
 <h3>{t('合并预览','追加プレビュー','Merge preview')}</h3>
 {files.map((f,i)=><div key={i}>{f.name||'JSON'} · {f.kind} · {f.size} {f.createdAt&&new Date(f.createdAt).toLocaleDateString()}</div>)}
 <div className="merge-counts">{[[t('新增','新規','New'),preview.added.length],[t('本机已有','登録済み','Existing'),preview.existing],[t('输入重复','入力重複','Repeated'),preview.repeated],[t('跳过','除外','Skipped'),preview.ignored.length]].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
 {preview.pending.length>0&&<p>{t('未收录或尚未到日期的备份编号将保留，暂不计入统计。','未収録・未来のIDも保管し、集計からは除外します。','Unknown or future backup IDs are kept outside current statistics.')} {preview.pending.join(', ')}</p>}
 {preview.ignored.length>0&&<details><summary>{t('活动列表中未匹配或未到日期','一覧の未収録・未来の公演','Unmatched or future list entries')}</summary>{preview.ignored.join(', ')}</details>}
 {preview.added.length>0?<details><summary>{t('核对新增场次','追加する公演','Inspect additions')}</summary>
 {preview.added.map(id=><p key={id}>#{id} {active.get(id)?.event_date} {active.get(id)?.title}</p>)}</details>:<p>{t('没有需要新增的记录。','新規の記録はありません。','Nothing to add.')}</p>}
 <div className="controls"><button className="confirm-merge" disabled={!preview.added.length} onClick={apply}>{t('确认合并','追加を確定','Confirm merge')}</button>
 <button onClick={()=>{stage([]);say('')}}>{t('取消','キャンセル','Cancel')}</button></div></section>}
 {notice&&<p role={error?'alert':'status'}>{notice}</p>}
 {canUndo&&!busy&&<button className="undo-merge" onClick={revert}>{t('撤销上次合并','前回の追加を取り消す','Undo last merge')}</button>}
 </details>
}
