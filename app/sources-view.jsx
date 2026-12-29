'use client'
import Privacy from './privacy'
import Feedback from './feedback'
import {useState} from 'react'
import {useLang} from './lang'

function Links({items}){
 return <div className="source-links">{items.map(([text,url])=><a key={url} href={url} rel="noreferrer">{text} ↗</a>)}</div>
}
export function Sources({artist}){
 const {t,lang}=useLang()
 const [show,toggle]=useState(false)
 const template=[
 t('事项（纠错 / 补充 / 署名 / 撤下）','ご用件（訂正・情報提供・クレジット・掲載取り下げ）','Request (correction / contribution / credit / removal)'),
 t('活动日期、场次或歌曲编号','公演日・公演名または楽曲ID','Event date and show or song ID'),
 t('需要修改的内容','変更したい内容','Requested change'),
 t('可核查的依据（可选）','確認用の出典（任意）','Supporting source (optional)'),
 t('允许使用的范围（仅核对 / 可公开事实）','利用範囲（確認のみ・事実の掲載可）','Scope (verification only / publish facts)'),
 t('署名及链接（默认均不公开）','お名前・リンクの掲載（原則非公開）','Credit and link (both private by default)')
 ].map(x=>x+'\n').join('\n')
 return <article className="sources">
 <small>RICO ARCHIVE　 /　 CREDITS & SOURCES</small>
 <h1>{t('资料协力与来源','資料協力・出典','Credits & sources')}</h1>
 <p>{t('本站是独立的非官方歌迷档案，与佐々木李子本人、所属事务所、唱片公司、企划方和资料平台没有隶属或代言关系。演出变更以主办方公告为准。','RICO ARCHIVE は佐々木李子さんの楽曲や出演情報、セットリストをまとめた非公式ファンサイトです。佐々木李子さんご本人、所属事務所、レーベル、各作品や情報提供元とは関係ありません。公演の最新情報は主催者の発表をご確認ください。','An independent fan archive, unaffiliated with and not endorsed by the artist, agency, labels, projects or data providers. Check organizers for schedule changes.')}</p>
 <Privacy/>
 <section>
 <h2>{t('感谢トリコ','トリコの皆さんへ','Thanks to torico')}</h2>
 <p>{t('感谢记录现场、分享回忆的每一位トリコ。我们用公开记录核对场次和曲序。涉及 X 的歌迷记录统一标注「来自トリコ的 X 公开内容」。','公演の記憶を残してくださったトリコの皆さんに感謝します。公開記録を公演日や曲順の照合に使い、X の記録は「トリコによる X の公開投稿より」と表記しています。','Thank you to everyone who keeps live memories alive. We check dates and running orders against public reports. Fan posts on X are credited collectively as “From public X posts by torico”.')}</p>
 <p>{t('默认不公开昵称、账号或个人链接。提供资料、允许刊载、同意署名和同意附链接分别确认。公开可见不代表本人参与本站或授权转载。','お名前・アカウント・個人のリンクは原則非公開です。資料提供、内容の掲載、記名、リンク掲載はそれぞれ確認します。公開投稿の参照は、投稿者の参加や転載許可を意味しません。','Names, accounts and personal links stay private by default. Submission, publication, credit and links are separate choices. Referencing a public post implies neither participation nor permission to republish it.')}</p>
 </section>
 <section>
 <h2>{t('资料如何整理','資料のまとめ方','How records are compiled')}</h2>
 <h3>{t('人物与发行作品','プロフィール・リリース','Profile & releases')}</h3>
 <p>{t('履历、唱片类型和曲序优先核对艺人及唱片公司资料。同一首歌可收录于多张唱片，保留原演唱名义。','経歴・作品区分・曲順は公式情報を優先します。複数のCDに収録された曲も歌唱名義を保持します。','Artist and label sources take priority for biography, release type and track order. Songs keep their performance credits across releases.')}</p>
 <Links items={[[artist.name_ja,'https://sasakirico.com/profile.html'],['Discography','https://sasakirico.com/discography.html'],['Lantis','https://sasakirico.lantis.jp/discography/'],['Victor','https://www.jvcmusic.co.jp/-/Artist/A025416.html']]}/>
 <h3>{t('演出与歌单','公演・セットリスト','Events & setlists')}</h3>
 <p>{t('活动编号、日期和场馆主要参考 Eventernote。部分 BanG Dream! 歌单参考 bandori.live，逐场保留来源。官方报道、公开播放列表和现场记录可互相补证。歌单可能不全，听歌统计是按参加记录推算的结果。','公演ID・日付・会場は主に Eventernote、一部の BanG Dream! の曲順は bandori.live を参照しています。公式レポート、プレイリスト、参加記録も照合します。セットリストには欠落があり、聴いた曲数は推定値です。','Event IDs, dates and venues mainly come from Eventernote. Some BanG Dream! setlists reference bandori.live. We cross-check official reports, playlists and attendee records. Listening totals are estimates from potentially incomplete sets.')}</p>
 <Links items={[[ 'Eventernote','https://www.eventernote.com/actors/佐々木李子/19452'],[t('使用条款','利用規約','Terms'),'https://www.eventernote.com/pages/termsofservice'],['bandori.live API','https://bandori.live/api']]}/>
 </section>
 <section>
 <h2>{t('版权与许可','著作権・ライセンス','Rights & licenses')}</h2>
 <h3>Wikidata · Wikipedia</h3>
 <p>{t('人物条目编号和生日等结构化资料可在 Wikidata 核对，适用 CC0。Wikipedia 条目正文和社区 Wiki 有各自的条款。本站人物简介自行撰写，未将 Wiki 正文或图片作为 CC0 资料使用。','人物IDや生年月日など、Wikidata の構造化データは CC0 です。Wikipedia の本文や各コミュニティ Wiki には別の条件があります。プロフィールは独自に執筆し、本文や画像を CC0 として扱っていません。','Wikidata structured data, including entity IDs and birth dates, is available under CC0. Wikipedia articles and community wikis have separate terms. Our profile is independently written. We do not treat wiki prose or images as CC0.')}</p>
 <Links items={[[artist.wikidata_qid,'https://www.wikidata.org/wiki/'+artist.wikidata_qid],['Wikidata · CC0','https://www.wikidata.org/wiki/Wikidata:Licensing'],['Wikimedia · §7','https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use#7._Licensing_of_Content']]}/>
 <h3>MusicBrainz</h3>
 <p>{t('参考 MusicBrainz 的艺人别名、录音标识符和首发日期。按曲名匹配的同名录音可能属于不同版本。核心数据适用 CC0，补充数据适用 CC BY-NC-SA 3.0，本站没有引入用户评分、标签或编辑历史。','別名・録音ID・初出日の照合に MusicBrainz を参照します。同名でも別の録音の場合があります。コアデータは CC0、補足データは CC BY-NC-SA 3.0 です。評価・タグ・編集履歴は掲載していません。','MusicBrainz provides aliases, recording IDs and first-release dates. Title matches can refer to a different recording. Core data uses CC0. Supplementary data uses CC BY-NC-SA 3.0. We do not publish user ratings, tags or edit histories.')}</p>
 <Links items={[[ 'MusicBrainz · '+artist.name_ja,'https://musicbrainz.org/artist/'+artist.musicbrainz_mbid],['Data License','https://musicbrainz.org/doc/About/Data_License'],['Database','https://musicbrainz.org/doc/MusicBrainz_Database'],['CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/'],['CC BY-NC-SA 3.0','https://creativecommons.org/licenses/by-nc-sa/3.0/']]}/>
 <p>{t('以上许可仅限对应资料。本站、接口和分享卡不授予其他来源的转载权。歌曲、图片、文字及商标等权利归相应权利人。','各ライセンスは対象データに限られます。当サイト・API・シェアカードは第三者の素材の転載を許諾するものではありません。楽曲・画像・文章・商標等の権利は各権利者に帰属します。','Each license covers only its specified material. This site, API and share cards do not grant reuse rights to third-party material. Rights in songs, images, text and trademarks remain with their respective holders.')}</p>
 </section>
 <section>
 <h2 id="feedback-ko">{t('补充、纠错与撤下','情報提供・訂正・取り下げ','Contribute, correct or remove')}</h2>
 {lang==='ko'&&<div><h3>익명 의견 보내기</h3><p>로그인 없이 Google 설문지에서 유형을 고른 뒤 두 번째 칸에 한국어로 작성하세요. 이름이나 이메일은 필요하지 않습니다. 개인 일정이나 백업 파일은 보내지 마세요.</p><ol><li>Correction · 자료 수정</li><li>Setlist · 세트리스트 추가</li><li>Suggestions &amp; bugs · 기능 제안 및 오류</li><li>Contribution · 자료 제공</li><li>Credit or removal · 출처 표기 또는 삭제</li></ol></div>}
 <p><Feedback direct/>　{t('可提交纠错、歌单、建议及署名或撤下请求。请勿提交私人资料。','訂正・セットリスト・ご意見・クレジット変更や削除のご依頼を受け付けています。個人情報は記載しないでください。','Send corrections, setlists, suggestions or credit and removal requests. Please omit private information.')}</p>
 <button aria-expanded={show} onClick={()=>toggle(!show)}>{t('查看反馈模板','連絡用テンプレート','Feedback template')}</button>
 {show&&<textarea aria-label={t('反馈模板','テンプレート','Template')} readOnly rows={12} onFocus={e=>e.target.select()} value={template}/>}
 </section></article>
}
