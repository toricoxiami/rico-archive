'use client'
import {useLang} from '../lang'
export default function Page(){
 const {t}=useLang()
 return <article><h1>{t('开放 API','公開 API','Public API')}</h1>
 <p>{t('只读接口，个人查询按需抓取，完整列表最多缓存一小时。','読み取り専用。個人記録は要求時に取得し、全件取得時のみ最長1時間キャッシュします。','Read only. User records are requested on demand and complete lists are cached for up to one hour.')}</p>
 {['artist','works?category=solo','appearances?limit=100','stats?userId='].map(x=><p key={x}><code>GET /api/v1/{x}</code></p>)}
 <p><a href="/sources">{t("来源与许可","出典と利用条件","Sources & licenses")} →</a></p>
 <a href="/api/openapi.json">OpenAPI 3.1 ↗</a></article>
}