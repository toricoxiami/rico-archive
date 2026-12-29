'use client'
import {json} from './download'
import Privacy from './privacy'
import {Lookup,useGate} from './lookup'
import {validUser} from '../lib/query.mjs'
import {GapList} from './gaps'
import Transfer from './transfer'
import {attendanceKey,backup,readRecords,storeRecords} from '../lib/backup.mjs'
import Footprints from './footprints'
import YearCard from './year-card'
import Diary,{Recap} from './diary'
import {parseImport} from '../lib/import.mjs'
import {useState,useEffect} from 'react'
import {useLang} from './lang'
import {today} from '../lib/sets.mjs'
function read(){try{return readRecords(localStorage)}catch{return []}}
function save(ids,merge=false){try{storeRecords(localStorage,ids,merge);return true}catch{return false}}
export function Mark({item}){
 const {t}=useLang(),[state,set]=useState(null)
 useEffect(()=>set(item.event_date<=today()?read().includes(item.source_id):null),[item])
 if(state===null)return null
 return <button aria-pressed={state} onClick={()=>{
 const ids=new Set(read());if(state)ids.delete(item.source_id);else ids.add(item.source_id)
 if(save([...ids]))set(!state);else alert(t('无法保存','保存できません','Storage unavailable'))
 }}>{state?t('✓ 已参加 · 撤销','✓ 参加済み · 取消','✓ Attended · Undo'):t('＋ 我参加过','＋ 参加した','＋ Mark attended')}</button>
}

export default function Journal({events,songs,offline=false,profile=null}){
 const {t}=useLang()
 const [duplicates,flagDuplicates]=useState(profile?profile.rowsRead>profile.uniqueCount:false)
 const gate=useGate(),[partial,warn]=useState(!!profile?.partial)
 const [visits,setVisits]=useState(false)
 const cardName=useState(profile?.nickname||profile?.userId||'')
 const chartScope=useState(''),cardOpen=useState(false)
 const chartView=useState('plays')
 const [ids,set]=useState(profile?.ids||[]),[year,y]=useState(''),[cut,date]=useState(profile?.cut||''),[msg,m]=useState(''),[q,search]=useState(''),[busy,b]=useState(false)
 const [unavailable,block]=useState(false),[paste,preview]=useState('')
 useEffect(()=>{
  date(today())
  if(profile)return
  function refresh(e){
   if(e&&e.key!==attendanceKey&&e.key!==null)return
   try{set(readRecords(localStorage));block(false)}catch{block(true)}
  }
  refresh()
  window.addEventListener('storage',refresh)
  return ()=>window.removeEventListener('storage',refresh)
 },[profile])
 const past=events.filter(e=>e.event_date<=cut)
 const mine=past.filter(e=>ids.includes(e.source_id))
 const selected=mine.filter(e=>e.event_date.startsWith(year))
 const years=[...new Set(past.map(e=>e.event_date.slice(0,4)))]
 function add(raw,replace=false,prefix=""){
 const valid=past.filter(e=>raw.includes(e.source_id)).map(e=>e.source_id)
 if(!replace&&!valid.length)return m(prefix+t('未匹配到已收录且已结束的活动。请检查编号或日期。','該当する過去の公演がありません。','No past events matched this archive.'))
 const current=read()
 const next=replace?current.filter(id=>!raw.includes(id)):[...new Set([...current,...valid])]
 if(!save(next,!replace))return m(t('无法保存','保存失敗','Storage unavailable'))
 set(next);m(replace?t('已移除','削除しました','Removed'):prefix+t('匹配 ','一致 ','Matched ')+valid.length+t(' 场 · 新增 ',' 件 · 新規 ',' · Added ')+(next.length-current.length)+t(' 场 · 已有 ',' 件 · 登録済み ',' · Already saved ')+(valid.length-next.length+current.length))
 }
 function mergeText(text){
 if(/^[\[{]/.test(text.trim())){preview({text});return}
 const result=parseImport(text)
 if(result.user&&!offline)return importUser(result.user)
 if(result.user)return m(offline?t('这是用户活动列表。离线版无法直接读取，请在「跨设备迁移与恢复」选择 JSON 备份，或将活动列表每页另存为 HTML 后逐页导入。','ユーザー一覧は直接取得できません。JSON または保存した各ページの HTML を選択してください。','Offline mode cannot fetch a user list. Select a JSON backup or each saved HTML page below.'):t('请在上方的公开记录输入框填写用户名：','上の欄にユーザー名を入力：','Enter this username above: ')+result.user)
 if(!result.ids)return m(t('未识别到活动。请粘贴活动链接、编号或有效的 JSON 备份。','公演URL・ID・JSONを確認してください。','Enter event URLs, IDs or a valid JSON backup.'))
 add(result.ids)
 }
 async function importUser(user){
 if(!validUser(user))return m(t("请检查用户名","ユーザー名を確認してください","Check username"))
 if(busy||!gate.start())return m(t("请等待查询按钮恢复。","しばらくお待ちください。","Wait for the query button."))
 b(true);m(t("正在排队或读取公开活动，请勿重复提交…","順番に取得しています…","Waiting for or reading public events…"))
 try{const res=await fetch('/api/v1/stats',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({userId:user}),cache:'no-store'})
 if(res.status===429){gate.pause(Number(res.headers.get("retry-after"))||10);return m(t("查询繁忙，请在倒计时结束后重试。","しばらくお待ちください。","Please wait before retrying."))}
 if(!res.ok)throw Error()
 const a=await res.json()
 flagDuplicates(a.rowsRead>a.totalUserEvents);warn(a.partial);add(a.matchedEvents.map(x=>String(x.source_id)),false,t('读取 ','取得 ','Read ')+a.rowsRead+t(' 条 · 去重后 ',' 件 · 重複除外後 ',' rows · Unique ')+a.totalUserEvents+' · ')
 }catch{m(t('无法导入，请检查用户名或粘贴活动链接。','取得失敗。公演URLを入力してください。','Import failed. Check ID or paste event URLs.'))}finally{b(false)}
 }
 return <><small>MY RICO　 /　 {process.env.NEXT_PUBLIC_RICO_STAGE==='public'?'1.0.0 PUBLIC BETA':'V1.0 BETA 2'}　/　{offline?t('离线版','オフライン','Offline'):t('在线版','オンライン','Online')}　·　{process.env.NEXT_PUBLIC_RICO_BUILD}</small><h1>{profile?'@'+profile.userId:t('我的现场','マイライブ','My shows')}</h1>
 {profile?<p>{t('公开记录 · 只读','公開記録 · 閲覧のみ','Public events · Read only')}　{t("已读取 ","取得 ","Retrieved ")}{profile.rowsRead} / {profile.total??'—'}　{t('去重后 ','重複除外後 ','Unique ')}{profile.uniqueCount}　{t('匹配 ','一致 ','Matched ')}{mine.length}　<a href="/stats">{t('返回我的记录','自分の記録へ','My records')} ↗</a></p>:<p>{t('记录只保存在当前浏览器，离线文件与不同网址分别保存。按日本日期排除未来活动。歌单推算不代表实际听到。','ブラウザ内で URL・ファイルごとに保存。未来の公演は除外。曲数はセットリストによる推定です。','Stored locally, separately for offline files and sites. Future shows excluded. Songs are inferred from setlists.')}</p>}
 <Privacy/>
 <div className="visitTabs">
 <button aria-pressed={!visits} onClick={()=>setVisits(false)}>{t('听歌统计','楽曲統計','Songs')}</button>
 <button aria-pressed={visits} onClick={()=>setVisits(true)}>{t('我的足迹','参加の足あと','My visits')}</button>
 </div>
 <div className="controls"><select aria-label="Year" value={year} onChange={e=>y(e.target.value)}><option value="">{t('全部年份','すべての年','All years')}</option>{years.map(n=><option key={n}>{n}</option>)}</select></div>
 {unavailable&&<p role="alert">{t('本机记录不可读，已停止写入。请勿清除浏览器数据。','記録を読み込めないため保存を停止しました。ブラウザのデータを消去しないでください。','Cannot read local records. Writes stopped. Do not clear browser data.')}</p>}
 {!profile&&<details className="localTools"><summary>{t('手动记录、导入与备份','手動記録・取り込み・バックアップ','Manual records, import & backups')}</summary>
 {offline&&<p>{t('离线版可使用完整图鉴。在线版输入 Eventernote 用户名后，点击「导入我的记录」并备份，再在「跨设备迁移与恢复」中选择备份。','オフラインでも図鑑を利用できます。オンライン版でユーザー名から追加し、バックアップを保存して「端末間の移行・復元」で読み込んでください。','The collection works offline. Import your Eventernote username online, download a backup, then use Transfer & restore here.')}</p>}
 {!offline&&!profile&&<><p>{t("输入 Eventernote 用户名即可，也可粘贴链接。只读查询不会修改记录，导入会合并并去重。","ユーザー名または URL を入力。閲覧のみでは保存せず、追加時は重複を除きます。","Enter a username or URL. Viewing saves nothing. Import merges without duplicates.")}</p><Lookup gate={gate} busy={busy} onImport={importUser}/><p role="status" style={{fontWeight:600}}>{msg}</p></>}
 <p>{offline?t('粘贴单场活动链接或编号。备份和活动列表文件请使用下方迁移入口。离线版无法直连用户主页。','公演URL・IDを入力するか、バックアップまたは保存済みのイベント一覧を選択してください。ユーザー名検索はオンライン版で利用できます。','Paste Eventernote event URLs, IDs or backup contents.'):t('查询间隔至少 10 秒，最多 20 页，缓存一小时。也可粘贴活动链接或备份内容。','検索間隔は10秒以上、最大20ページ、キャッシュ1時間。公演URLも使えます。','Wait 10 seconds between queries. Up to 20 pages, cached for one hour. Or paste event URLs or backup contents.')}</p>
 <form className="controls" onSubmit={e=>{e.preventDefault();mergeText(e.currentTarget.paste.value)}}><input name="paste" required placeholder="https://www.eventernote.com/events/…"/><button>{t('合并','追加','Merge')}</button></form>
 {offline&&<p role="status" style={{fontWeight:600}}>{msg}</p>}

 <p/>
 <input type="search" placeholder={t('查找日期、场馆或活动','日付・会場・公演','Date, venue or event')} value={q} onChange={e=>search(e.target.value)}/>
 {q&&past.filter(e=>!ids.includes(e.source_id)&&[e.event_date,e.title,e.venue].join(' ').toLowerCase().includes(q.toLowerCase())).slice(0,12).map(e=><button className="pick" key={e.id} onClick={()=>add([e.source_id])}>＋ {e.event_date} · {e.title}</button>)}
<div className="controls">
 {!profile&&<button disabled={!cut||unavailable||!ids.length} onClick={()=>{
  try{
   const data=backup(readRecords(localStorage))
   json(data,'Rico-events-'+data.createdAt.slice(0,19).replaceAll(':','-'))
  }catch{block(true)}
 }}>{t('备份记录','バックアップ','Backup')}</button>}</div>
 {!profile&&cut&&!unavailable&&<Transfer ids={ids} events={events} cut={cut} set={set} clear={()=>m('')} paste={paste}/>}
</details>}
 {duplicates&&<p role="status">{t('公开列表含重复场次，已去重。请核对有无遗漏，合并不会删除原有记录。','公開リストの重複を除きました。抜けがないかご確認ください。追加時に既存の記録は削除されません。','Duplicate events removed. Check for missing shows. Merging keeps existing records.')}</p>}
 {partial&&<p role="alert">{t("只取得部分活动，请核对遗漏场次。","一部のみ取得しました。","Partial results. Check for missing events.")}</p>}
 {visits&&<Footprints selected={selected} year={year}/>}
 <div hidden={visits}>
 <Recap selected={selected} year={year}/>
 <Diary chartScope={chartScope} chartView={chartView} key={year} year={year} past={past} mine={mine} selected={selected} songs={songs} remove={profile?null:id=>add([id],true)}>
 {selected.length>0&&<YearCard cardName={cardName} chartScope={chartScope} cardOpen={cardOpen} years={[...new Set(mine.map(e=>e.event_date.slice(0,4)))]} setYear={y} key={'card-'+year} year={year} selected={selected} mine={mine} past={past} songs={songs}/>}
 <GapList key={'gaps-'+year} events={selected}/>
 </Diary>
 </div>
 </>
}
