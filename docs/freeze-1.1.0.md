# 1.1.0 · 2026-12-31 · 发布构建 314416b4

发布目标为正式站 https://riconotorico.live/ 。换机先核对 origin/main、Vercel Production 和 /api/v1/meta。预期 1.1.0、314416b4、596 场、235 首。切换前生产为 7f03206 / 10587eb5。以下冻结记录为历史基线，勿直接回写。

日语年度回顾采用新文案，按日本时间切换今年与往年措辞，保留统计范围、网址和标签。通过数据、四语、日历、beta、构建、HTTP、四种手机宽度模拟以及跨年文案测试。个人分享和公告由用户另行操作。

# 1.1.0 分享调整候选 · 2026-12-31 · 仅 beta

最新 beta 构建 `abe96156`，旧冻结标签 `freeze-1.1.0-c5aefd3` 仍对应 dc31513c。候选包含应用与测试改动，下面的仅文档差异说明适用于旧基线。换机先核对远端 beta 和实际构建。正式站未切换，公告和 X 发布需另行确认。

# 1.1.0 冻结基线与 P1 验收清单

2026-12-30 · 仅供换机交接。本轮没有发布、回退或安排公告。

| 项目 | 核对结果 |
|---|---|
| 冻结标签 | [freeze-1.1.0-c5aefd3](https://github.com/toricoxiami/rico-archive/tree/freeze-1.1.0-c5aefd3) |
| 应用提交 | c5aefd3bef845808fb0d2f3632f5b9d153f47251 |
| 受保护 beta | [固定入口](https://rico-archive-git-beta-xiami4.vercel.app/) · 1.1.0 · dc31513c · 596 场、235 首、164 场有歌单 |
| 当时的 main | 7f03206d786b8bc67907cc560893e93d7c400ce3 · 1.1.0-beta.1 · 10587eb5 |

## 换机核对

先读 [AGENTS.md](../AGENTS.md)。已有同一历史的干净 beta 工作区可执行以下命令。有本地改动、旧历史或分叉时先保留现场，不强制重置。新设备可在空目录执行 `git clone --branch beta https://github.com/toricoxiami/rico-archive.git rico-archive-v11` 后进入仓库。

```powershell
git status -sb
git fetch origin tag freeze-1.1.0-c5aefd3
git pull --ff-only origin beta
git rev-parse freeze-1.1.0-c5aefd3
git diff --name-only freeze-1.1.0-c5aefd3 HEAD
```

标签应指向上表完整提交。本轮差异仅 HANDOFF.md 与本清单。若出现其他差异，先核对后续提交。冻结标签保留不移动。需要独立复核时，在未占用路径执行 `git worktree add --detach ../rico-check-110 freeze-1.1.0-c5aefd3`。本地候选备份已隔离恢复并通过完整性检查，原生产备份也已验证。私有备份、浏览器记录和环境配置不随仓库同步。

## 再冻结验收

旧标签 `freeze-1.1.0-ed5daca`（3b55136a）保留。新增[官方 FC 两部活动](https://x.com/sasakiricoSTAFF/status/2136401568983318584)，[2 月月历](https://rico-archive-git-beta-xiami4.vercel.app/appearances?view=month&month=2027-02)中 14 日为两场一天。fc-20270214-1 上午、fc-20270214-2 下午，地点、时间、歌单待公布。586 条索引加 10 场补录，446 天、137 个多场日。

通过 npm test、lang、calendar、beta、shared-limit（内存模拟）、build、http、query-http、calendar-ui.py 四语四主题 16 组。构建后执行 `python -X utf8 tests/fc-ui.py`，Chrome 模拟 320、360、390、430 像素，验证两场详情及 API、中文正序和倒序刷新、年份逆序、侧栏和模拟个人记录。换机复核时使用新标签及构建号。

## 上一冻结版已通过

- [x] 本地日本时间 2027-01-01 00:01 跨年显示。Edge 触控模拟覆盖中文 320、日语 360、韩语 390、英语 430 像素。侧栏、月历选日、曲库升序与刷新、待核实 3 首均正常。
- [x] 模拟 Eventernote 格式错误、空记录、404 和 429。倒计时及错误提示正常，未写入本机参加记录，未使用真实账号。
- [x] 四语入口的 Open Graph 和 X 大图标签完整，说明共用日文。[黑胶封面](../public/rico-share.png) 为 1200×630，正式域名图片与冻结文件哈希相同。
- [x] 意见箱公开页可访问。四语公告主帖及首条回复已在原设备拟好并预检长度，未上传草稿、未发送或定时发布。

## 上一冻结版第二轮复核

2026-12-30 · Windows · beta eabd2a4。原工作区干净，左右独有提交数 0 / 6，快进同步。标签完整 SHA 与上表相符，应用和数据无差异。换机仍按上方流程，安装依赖后复跑下列检查。

- [x] npm test、node tests/lang.mjs、node tests/calendar.mjs、node tests/beta.mjs、npm run build、node tests/http.mjs、node tests/query-http.mjs 均通过。python tests/calendar-ui.py 的 Chrome 四语 × 四主题 16 组通过，使用模拟记录。
- [x] node tests/shared-limit.mjs 初次缺 fakeredis（退出 13）。在仓库外安装 fakeredis[lua] 2.42.1 后通过，30 个并发请求中读取 1 次、延后 29 次。换机可用 RICO_TEST_PYTHON 指向安装了该依赖的 Python。未访问真实 Redis。
- [x] 登录固定 beta，meta 返回 1.1.0 / 3b55136a、235 首、594 场。公开索引 setlists 为 0，出演页有歌单 164 场，与本地日历一致。[2027 年 1 月](https://rico-archive-git-beta-xiami4.vercel.app/appearances?view=month&month=2027-01)选 10 日得到 502404，1 场、无歌单。
- [x] 从原意见箱进入管理页核对接收开关、关联回复表与共享范围。未提交、修改或新建表单。后台细节不入库。
- [x] Vercel 当前生产 7f03206 和前一生产 137cae0 均 Ready，回退入口可用，未执行。以后切换前优先核对当前生产作为恢复目标，重新查看用量及权限。
- [x] 对照[来源清单](sources-policy.md)复读 [Eventernote 条款](https://www.eventernote.com/pages/termsofservice)、[bandori.live API](https://bandori.live/api) 和 [MusicBrainz 许可](https://musicbrainz.org/doc/About/Data_License)。MusicBrainz 核心数据为 CC0，补充数据另有条件。前两站未查到覆盖整库再分发的明确许可。

## 后续确认

- 用户已确认前版 Android 四项通过及 X 分享卡片效果。新版本尚未在实体设备复验。LINE 预览待核，只使用正式首页链接。
- 小鸟按项目原创处理。第三方资料按各自条款核实用途，未确认整库再分发许可。离线候选仅供本机验证。
- 文案与发布时间由用户决定。正式切换前另行确认授权、生产目标、额度和恢复方案。

[1.2.0 首页规划](homepage-1.2.0.md) 另期处理。
