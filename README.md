# RICO ARCHIVE ｜ 佐々木李子

[サイトを見る · 访问网站](https://riconotorico.live/)　·　[資料と出典 / 资料来源](https://riconotorico.live/sources)　·　[备份与迁移](docs/transfer.md)　·　[開発計画 / 开发路线图](docs/roadmap.md)

佐々木李子さんの楽曲や出演イベント、セットリストをたどれる非公式のファンアーカイブです。参加した公演を記録すると、これまでに聴いた曲や一年の思い出を振り返れます。ご本人・所属事務所・各主催者とは関係ありません。

这是由粉丝整理的佐々木李子音乐与演出档案，支持日本語、简体中文、English 和 한국어。你可以从一首歌查找演出记录，也可以从一场演出回看歌单。本站与艺人本人、所属事务所及活动主办方无隶属关系。

## V1.1.0 Open Archive

当前开发分支已加入静态详情与只读目录。运行本地服务后访问 [/api](http://localhost:3000/api) 查看四语说明。正式站发布后可访问[在线 API 说明](https://riconotorico.live/api)。

## 开始使用

- **浏览档案**　在[网站首页](https://riconotorico.live/)切换语言和主题，查看人物年表、作品和活动。基础资料快照日期为 2026-12-01，近期活动索引于 2026-12-30 增量核对，歌单另行补录。
- **记录现场**　在[我的现场](https://riconotorico.live/stats)添加到场记录，查看听歌图鉴和年度回顾。歌单尚缺或曲目未关联时，统计可能不完整。
- **离线浏览**　在本地安装依赖后运行 `npm run preview`，用浏览器打开生成的 RicoArchive.html。站外链接需要联网，按用户名查询 Eventernote 需要在线服务。
- **换设备**　个人记录保存在当前浏览器。网站、离线文件和其他设备各自保存。清除浏览器数据或移动文件前，请先导出全部年份的备份，再到目标端预览并合并。

## 一起整理活动日历

[合作说明与样例](docs/calendar.md)列出了当前进度、场次匹配规则和可交换字段。

## 纠错、补充与撤下

请通过[来源页的意见箱](https://riconotorico.live/sources#feedback-ko)提供活动日期、场次和需要修改的内容。署名与附链接分别确认，默认匿名。请勿在公开 Issue、PR 或评论中发布个人备份、账号、未授权原帖、表单回复或密钥。

## 代码与资料使用

V1.1.0 的原创程序代码采用 [MIT](LICENSE)。原创歌曲分类映射采用 CC BY 4.0，其他数据和视觉素材不在此范围。参见 [API 与许可范围](docs/open-archive.md)。第三方代码、资料及相关标识适用各自的许可或使用条款。请在转载或批量分发前逐项核实权利范围。详见[来源与署名说明](docs/sources-policy.md)。

## 本地开发

使用 Node.js 22.16 或兼容版本，在项目根目录运行以下命令。

```sh
npm ci
npm run dev
```

打开 [localhost:3000](http://localhost:3000)。配置项见 [.env.example](.env.example)，真实配置只存放在本地或部署平台。请使用模拟数据测试导入与限流。

```sh
npm test
node tests/lang.mjs
node tests/beta.mjs
npm run build
node tests/http.mjs
```

HTTP 测试会临时使用本机端口 38679。main 对应正式站，beta 用于开发和预览。离线版随指定版本单独更新。参见[维护约定](docs/maintenance.md)、[歌单维护](docs/setlist-editor.md)与[更新记录](CHANGELOG.md)。
