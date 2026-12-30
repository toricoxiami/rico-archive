# 08 · 来源、署名与许可核查

网站 /sources 和离线 #/sources 使用同一组件。活动及作品页保留机构证据链接，API 使用 Link rel=describedby 指向来源页。各来源分别适用自己的条款。非官方说明不代替许可，不把整站或导出标为 CC0。

## 资料路径

- [Wikidata Q11382280](https://www.wikidata.org/wiki/Q11382280) 供生日、人物编号及外部标识符比对。人物页使用本地整理字段，不调用百科正文。[结构化数据 CC0](https://www.wikidata.org/wiki/Wikidata:Licensing) 不延伸至链接页面、图片或文章。
- 现有公开字段中没有发现直接引用的 Wikipedia 或 BanG Dream! 社区 Wiki 正文。原始 Wikidata 中的 sitelinks 仅为关联。日后确需复用文章时按[维基媒体条款第 7 节](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use)及具体页面核对作者、稳定版本、许可链接、修改说明和相同方式共享要求。其他社区 Wiki 和图片逐项核查。
- [MusicBrainz](https://musicbrainz.org/artist/dcbe8eb6-8ceb-4215-a844-f16c39dd78f2) 的艺人别名、录音 MBID、名称及发行日期供比对。按标题匹配可能混淆版本。按[数据库字段说明](https://musicbrainz.org/doc/MusicBrainz_Database)区分核心资料和补充资料，见[许可](https://musicbrainz.org/doc/About/Data_License)。评分、注释、标签、编辑历史不进入页面和接口。不要直接发布原始快照。
- [Eventernote](https://www.eventernote.com/pages/termsofservice) 提供活动索引参考与公开参加记录。[bandori.live](https://bandori.live/api) 整理部分企划歌单。公开可读不等于获得整库再发布授权。未确认整库再分发许可，正式公开前复核两站条款和所需授权，尤其是批量接口和离线文件。
- 仅展示外部播放列表链接及曲目事实，不据此取得歌词、录音、海报或照片的权利。

## 署名审批

1. 在本机运行 node scripts/credit-register.mjs 生成或补齐 .private-history/credits.json。按活动与证据网址建档，记录原始位置，原始网址只保存在私有材料中。登记表不打包、不上传。核对证据或链接变动后新条目重新待核实。
2. 分开登记提供者代号、资料使用范围、是否署名、是否公开链接、获准显示的名称、证据存放位置和确认日期。不默认已获准，未回复不代表同意。核对用材料不对外转载。
3. 有许可后按场次复核，单独审查公开层和回归测试。台账不自动发布姓名、链接或任何附件。若申请撤回，先处理对应记录及旧分享链接，再测试网页、API、离线文件并登记处理结果。
4. 署名未确认时，X 的歌迷来源统一写作「来自トリコ的 X 公开内容」，其他个人记录不标注为 X。保留官方和机构出处。

## 公开仓库的字段范围

- data/events.json 保留 586 条与本艺人相关的 Eventernote 场次编号、日期、标题及地点，页面按编号生成出处。另有 10 条补录，含[官方 FC 公告](https://x.com/sasakiricoSTAFF/status/2136401568983318584)中的 2027-02-14 上午场和下午场，暂未公布的场馆和时间留空。data/bandori.json 保留 36 场相关曲序及逐场链接。两站公开说明中未确认整库再分发许可。减少字段不代表授权，继续批量转载、打包或合作转交前应另行确认。
- data/artist.json 和 data/recordings.json 仅包含 MusicBrainz 标识、姓名别名、标题和首次发行日期。核心数据按 CC0 处理，附加数据另有许可。未附带完整响应、发行组快照或 Wikidata 实体原件。
- 共享合作样本时优先提供自行整理且已确认可分享的事实及官方出处。涉及争议的条目通过[意见箱](https://riconotorico.live/sources#feedback-ko)联系维护者。
