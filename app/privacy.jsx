'use client'
import {useLang} from './lang'
export default function Privacy(){
 const {t}=useLang()
 return <details className="privacy"><summary>{t('查询与隐私','検索とプライバシー','Lookups and privacy')}</summary>
 <p>{t('正式站使用 Vercel Web Analytics 统计公开页面访问量。统计不含网址查询参数、个人统计页或到场记录。','公開サイトでは Vercel Web Analytics で公開ページの閲覧数を集計します。URL のクエリ、個人の集計ページ、参加記録は対象外です。','The public site uses Vercel Web Analytics for page views. We exclude URL query parameters, personal stats pages and attendance records.')}</p>
 <p>{t('参加记录保存在当前浏览器。更换域名、设备或清除数据前，请导出备份。分享图片和文案含个人统计，发布前请先确认。','参加記録はこのブラウザに保存されます。ドメインや端末の変更、データの消去前にバックアップしてください。画像や投稿文には個人の集計結果が含まれます。共有前に内容をご確認ください。','Attendance is saved in this browser. Export a backup before switching domains or devices or clearing data. Review your personal totals before sharing images or captions.')}</p>
 <p>{t('在线查询时本站服务器会用该用户名读取 Eventernote 公开活动，完整列表最多缓存一小时。只读查询的网址含用户名，可能保留在浏览器历史中。导入仅合并到本浏览器，不会修改 Eventernote。','オンライン版で検索すると、当サイトのサーバーがユーザー名を使って Eventernote の公開情報を取得し、全件取得できた場合は最長1時間キャッシュします。閲覧用URLにはユーザー名が含まれ、履歴に残る場合があります。追加先はこのブラウザのみで、Eventernote の登録内容は変更されません。','For online lookups our server uses the username to fetch public Eventernote events and caches complete lists for up to one hour. Read-only URLs include the username and may appear in browser history. Import merges locally without changing Eventernote.')}</p>
 <p>{t('只读结果网址可能进入托管服务日志，请勿直接转发。导入时用户名通过请求正文发送。浏览器只接收匹配本档案的活动和汇总数字。分享卡可能自动填入昵称或用户名，可清空隐藏。','閲覧用URLはホスティング事業者のログに残る場合があります。転送はお控えください。取り込み時はユーザー名をリクエスト本文で送信します。参加履歴は当サイトに一致する公演と集計値のみ返します。カードの表示名にはニックネームかユーザー名が入り、空欄で非表示にできます。','Read-only URLs may appear in hosting logs. Do not forward them. Imports send the username in the request body. Only matching events and totals are returned from your history. Clear the prefilled nickname or username to hide it on the card.')}</p>
 <p>{t('意见箱使用外部 Google Forms。提交前请核对表单设置，勿填写私人资料。','ご意見の送信には外部サービスの Google フォームを使用します。送信前にフォームの設定をご確認のうえ、個人情報は記入しないでください。','Feedback opens Google Forms. Review its settings and omit personal information.')}</p></details>
}
