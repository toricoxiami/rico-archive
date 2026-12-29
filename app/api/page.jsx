'use client'
import {useLang} from '../lang'
const copy={
 zh:['开放 API','只读目录 · 无需密钥。请缓存结果，遇到 429 请稍后重试。','仅含获准分发的歌单。空列表不代表未演唱。个人查询不对外开放。','版本与数量','艺人','歌曲','单曲','演出关联','活动索引','场次','歌单','来源与许可'],
 ja:['公開 API','読み取り専用・キー不要。結果を保存し、429 の場合は時間をおいてください。','再配布可能な曲順のみ。空の結果は未歌唱を意味しません。個人記録は対象外です。','バージョンと件数','アーティスト','楽曲一覧','楽曲','出演履歴','イベント一覧','公演','セットリスト','出典と利用条件'],
 en:['Public API','Read only · No key required. Cache results and back off on 429.','Only cleared setlists are included. Empty results do not mean a song was never performed. Personal lookups are excluded.','Version and counts','Artist','Works','Work','Performances','Event index','Event','Setlists','Sources and licenses'],
 ko:['공개 API','읽기 전용 · 키가 필요 없습니다. 결과를 캐시하고 429 응답 시 잠시 후 다시 시도하세요.','재배포가 허용된 세트리스트만 포함합니다. 빈 목록은 미가창을 뜻하지 않습니다. 개인 기록은 제외합니다.','버전과 수량','아티스트','곡 목록','곡','공연 이력','일정 목록','공연','세트리스트','출처 및 이용 조건']
}
export default function Page(){
 const {lang}=useLang()
 const [title,intro,scope,...labels]=copy[lang]
 return <article><small>RICO ARCHIVE　/　V1.1 BETA</small><h1>{title}</h1>
 <p>{intro}</p><p>{scope}</p>
 {['meta','artist','works','works/97','works/97/performances','appearances','appearances/72175','setlists'].map((path,i)=>
 <p key={path}>{labels[i]}　<a href={'/api/v1/'+path}><code>GET /api/v1/{path}</code></a></p>)}
 <a href="/api/openapi.json">OpenAPI 3.1 ↗</a>　<a href="/sources">{labels[8]} →</a></article>
}
