'use client'
import {Lookup,useGate} from '../lookup'
import {useLang} from '../lang'
export default function Results({user='',data:s,total,invalid,failed,retry}){
 const {t}=useLang(),gate=useGate(retry)
 return <><h1>{t('现场听歌统计','参加記録','My shows')}</h1>
 <Lookup gate={gate} user={user}/>
 <p>{t('按需查询公开活动，最多 20 页，缓存 1 小时。','公開記録を最大20ページ取得し、1時間キャッシュします。','Fetches up to 20 public pages on demand, cached for one hour.')}</p>
 {invalid&&<p>{t('用户名格式错误','ユーザー名が無効です','Invalid username')} (A–Z, a–z, 0–9, _, - · 1–40)</p>}
 {retry&&<p>{t("查询繁忙，请在倒计时结束后重试。","混み合っています。カウントダウン終了後に再度お試しください。","Busy. Please retry when the countdown ends.")}</p>}
 {failed&&!retry&&<p>{t('查询失败，请核对用户名或稍后重试。','取得できません。ユーザー名をご確認ください。','Unable to fetch records. Check the username or try again later.')}</p>}
 {s&&<><p>{t('读取活动','取得件数','Retrieved')} {s.totalUserEvents} / {total??'—'}　{t('匹配出演','該当公演','Matches')} {s.matchedAppearanceCount}　{t('含歌单','セットリストあり','With setlists')} {s.withSetlistCount}</p>
 <p>{s.withSetlistCount?s.heardWorks+' / '+s.totalWorks:t('暂无匹配歌单，无法计算听歌数量。','セットリストがないため曲数は不明です。','No matching setlists. Song count is unknown.')}</p>
 {s.matchedEvents.map(x=><a className="row" key={x.source_id} href={'/appearances/'+x.source_id}><small>{x.event_date}</small><strong>{x.title}</strong><span>{x.venue}</span></a>)}</>}</>
}