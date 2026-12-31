# 1.1.0 · 访问分析维护更新 · b2616442

Vercel Hobby Web Analytics 仅加载在正式域名的公开页面。排除个人统计、维护、API 数据请求、预览与离线页面。仅发送页面浏览事件，移除查询字符串及锚点，未启用自定义事件。修改时运行 tests/privacy.mjs，检查线上统计请求和 /stats 隔离。原 v1.1.0 标签仍对应 314416b4。

# 1.1.0 · 2026-12-31 · 发布构建 314416b4

后续任务统一查阅[开发路线图](docs/roadmap.md)。1.1.0 已上线，以下旧版本中的待发布事项仅供追溯。1.2.0 先试首页与人物百科，尚未排定发布日期。

发布目标为正式站 https://riconotorico.live/ 。换机先核对 origin/main、Vercel Production 和 /api/v1/meta。预期 1.1.0、314416b4、596 场、235 首。切换前生产为 7f03206 / 10587eb5。以下冻结记录为历史基线，勿直接回写。

日语年度回顾采用新文案，按日本时间切换今年与往年措辞，保留统计范围、网址和标签。通过数据、四语、日历、beta、构建、HTTP、四种手机宽度模拟以及跨年文案测试。个人分享和公告由用户另行操作。

# 1.1.0 分享调整候选 · 2026-12-31 · 仅 beta

最新 beta 构建 `abe96156`，旧冻结标签 `freeze-1.1.0-c5aefd3` 仍对应 dc31513c。候选包含应用与测试改动，下面的仅文档差异说明适用于旧基线。换机先核对远端 beta 和实际构建。正式站未切换，公告和 X 发布需另行确认。

四语文案说明统计范围，首页链接在标签前，复制与 X 编辑共用同一段文本。少见演唱榜和小卡排除翻唱，其他统计保留。通过 npm test、lang、calendar、beta、build、HTTP、模拟查询和隔离离线 beta、mobile 测试。Chrome 模拟记录实测四语文案及链接参数、日语 PNG 下载，未连接 X 发帖。旧版手机验收不代表新版本真机结果。

# 1.1.0 再冻结 · 2026-12-30 · 未发布

换机先读 [冻结基线与 P1 验收清单](docs/freeze-1.1.0.md)。新版标签 `freeze-1.1.0-c5aefd3`，构建 `dc31513c`，596 场、446 天、235 首、164 场有歌单。保留旧标签。请核对远端标签与部署，勿依据旧记录覆盖。保持预览保护，未经确认不合并 main、不发布、不排程、不开发 1.2.0。

中文曲库使用正序和倒序，默认仍为倒序。2027-02-14 两场 FC 独立编号，待官方公布地点及时间。此前 Android 四项与 X 预览已由用户确认，新构建通过模拟回归。LINE 实际预览待核，文案及发布时间由用户决定。

## 以下为历史记录

# 1.1.0 · 2026-12-30 公开前检查（仅 beta）

构建 3b55136a。统一网站、个人记录、API、OpenAPI 与 npm 版本。近期活动索引 2026-12-30 增量核对，新增 [1 月 10 日](https://www.eventernote.com/events/502404) 和 [2 月 6 日](https://tokyowilds.jp/news/ice-hockey-fes-2027_2nd/)，586 条索引加 8 场补录，共 594 场、445 天、235 首、164 场有歌单。人物基础资料核对日期不变。历史记录中的旧数字和候选版本仅供追溯。

本地通过数据、日历、四语、beta、构建、HTTP 和模拟查询检查。Edge 在日本时间 2027-01-01 00:01、320 和 1440 px 下核对首页近期活动、月历、曲库、统计及 API。保留预览保护。生产仍是 main 7f03206 / 10587eb5，切换前重新核对生产目标、额度和授权。小鸟公开使用许可及第三方数据再分发范围仍待确认。未发布，未刷新独立离线文件。

## 后续版本方向 · 1.2.0

[首页与人物百科规划](docs/homepage-1.2.0.md) 已记录，尚未开发。首页将以佐々木李子的人物介绍与百科为主，保留 Eventernote 查询并降低其展示优先级。布局待试版。

# Beta 曲库年份补录 · 2026-12-30

构建 a7282da6。lib/song-years.mjs 补录 84 首索引依据（47 首公开资料、37 首站内最早演唱记录）。共 232/235 首有年份，94、112、195 仍待核实。优先录音首发或单曲配信，再采用唱片收录、视频公开或其他公开资料，最后参考演出。现场时间不写入 release_date。补早期歌单时同步核查 tests/archive.mjs 的最早场次校验。正式站与独立离线文件未更新。

# Beta 曲库年份索引 · 2026-12-30

构建 76f4afcf。按歌曲浏览默认从新到旧，/works?order=asc 从旧到新。优先录音首发日期（101 首），缺失时标出最早已知收录年份（47 首），其余 87 首置底待核实。每组先显示 15 首，按专辑浏览保留曲序。已在本地 Edge 验证切换、刷新、加载和搜索。

# Beta 目录与月历试用 · 2026-12-30

构建 4cff68bc，仅 beta。宽屏（≥1400px）使用可收起的站内目录，其余宽度用页头菜单。月历在 ≥960px 时右侧显示选中日的全部场次，小屏在下方显示。本机 Edge 已测 320、390、1100、1400、1600px 选日与目录跳转。正式站和独立离线文件未更新。

后续参考 [唯鸡百科](https://www.avemujica.wiki/index.html) 的日历布局、分层导航和访谈目录。仅作信息组织参考，保持本站视觉风格，不批量引入素材。访谈待版本和数据维护稳定后再做。考虑按年份、媒体、身份、企划和主题分类，单篇提供出处、原创摘要、章节目录、前后篇和相关歌曲与演出。

# 换机入口 · 2026-12-30

**未发布。** 正式站 main 7f03206 / 10587eb5（234 首）。beta 构建 8c197160（235 首）。只修复离线路由，线上应用源码与数据不变。构建编号包含 scripts/offline.jsx。回退基线 86879a4 / 12031d5b，需复查旧版可用 git worktree add --detach ../rico-check-86879a4 86879a4 在空路径建立隔离副本，勿重置共享分支。最新提交用 git log -1 --oneline 核对。生产发布授权尚未核实，保留稳定版。当前生产为未来回退首选，详见下节。

先看[另一台 Windows PC](#另一台-windows-pc)，不要把旧历史、私有资料或原有离线文件推送到公开仓库。新克隆在 Windows、Git 2.53、Node 24.13.1、npm 11.8.0 下使用本机 npm 缓存安装成功，数据、日历、四语、beta、额度模拟、构建及两组 HTTP 测试通过。未实测另一台实体设备。

[维护清单与离线测试](docs/maintenance.md#2026-12-30-候选复核) · [受保护月历](https://rico-archive-git-beta-xiami4.vercel.app/appearances?view=month)。已通过隔离离线测试和线上版本地回归（数据、四语、beta、构建、HTTP、16 组日历测试）。后续核实缺失歌单与场馆。

## 发布门槛复核 · 2026-12-30 · 暂留 beta

正式站未发布本轮改动。main 7f03206，当前生产 AaksoJ7yZzZojPryCnc61TLP9sXj / 10587eb5，前一生产 FwgWAgPbu7wQAP5uLGm11ZQZX1KZ 为 Ready、回退菜单可用，未实际操作。已验收 beta 2c208a7（应用 8b2abb6，构建 12031d5b），本次仅补文档。包版本 1.1.0-beta.1。发布前须明确本次 main 授权与回退范围，重新核对实际分支、生产目标和免费额度。不要把本文视作发布授权。

本地正式模式用回环地址和正式 Host 验证了索引、robots、站点地图、公开 API 缓存与 304、个人接口 no-store、统计页 noindex、维护入口 404、非正式 Host 403、署名与场馆筛选。已恢复常规预览构建并复跑 HTTP。生产配置及访问控制未动，未进行新版上线后验证。发布演练未分发离线文件。后续已在独立临时目录验证生成，未覆盖旧文件。按需生成时使用 npm run sync:offline 和 node tests/beta.mjs --offline。

跨 PC 请先核对 git status -sb，干净的 beta 执行 git fetch origin 和 git pull --ff-only origin beta，再用 git log -1 --oneline 查看当前文档提交及 npm.cmd ci --include=dev 安装依赖。部署状态以该提交 Vercel 状态为准。

## V1.2 发布候选 · 2026-12-30 · beta

应用提交 8b2abb6，构建 12031d5b。候选应用部署 AbQus2DaAGizVz4UdFHccdwwb1hr 已成功。此处记录修复离线路由前的验收。发布判断另行进行，未改 main。上一轮场馆筛选 c7c0d75 构建 a96d9ab5，Vercel 成功。

- 已登录的固定 beta 预览核对 meta（235 首、592 场）、三越劇場 8 场、从详情跳转后切换月历及刷新、2026 有歌单 61 场、12 月 8 场。四组窗口和语言主题配对（320 日酒红、360 韩黑金、390 英蓝、430 中黑白）无横向溢出，恢复原设置。匿名预览受保护，登录态 robots 禁止所有爬虫，维护入口仅预览可见。
- 本地 Chrome 16 组含模拟触控、键盘、个人记录隔离、月末、空结果和跨年。npm test、四语、beta、calendar、build、HTTP、query-http、shared-limit 通过。Redis 仅内存模拟，未实测线上共享存储及外部账号，不保证真机或读屏行为。未提交个人数据。
- Vercel 控制台核对当前生产 AaksoJ7yZzZojPryCnc61TLP9sXj，main 7f03206，构建 10587eb5。发布新版本后如需恢复，应优先核对并恢复这份 V1.1。其上一份生产 FwgWAgPbu7wQAP5uLGm11ZQZX1KZ（137cae0）为 V1.0，显示 Ready，但 API 与索引范围不同。未执行回退或验证回退权限。现网静态详情、meta、robots、站点地图及分享图命中缓存，个人统计和缺参 API 禁止缓存，维护页 404。
- 另一台电脑在干净 beta 使用 git fetch origin、git pull --ff-only origin beta、git log -1 --oneline、npm.cmd ci --include=dev。验收步骤见下文。个人到场只用网站备份迁移。场馆选项按确切名称，不推断别名或合并分厅。保留全部原始记录。

## 第一阶段 · V1.2 内测交接 · 2026-12-30

第一阶段 beta 应用提交 ce857e5，构建 5a988404，沿用 1.1.0-beta.1 包版本。正式站 main 保持 7f03206，线上 meta 仍为 10587eb5。以下提交均已核对 GitHub Vercel 成功。预览未登录返回 302，第一阶段未做登录后线上或真机测试。使用 [月历](https://rico-archive-git-beta-xiami4.vercel.app/appearances?view=month) 和 [年度统计](https://rico-archive-git-beta-xiami4.vercel.app/appearances?view=year) 复查。只做文档更新不会改变构建号。

| 应用提交 | 构建号 | 变更 |
| --- | --- | --- |
| 8dd9f62 | cdc11746 | 列表、月历、年度、到场标记 |
| 3fe1739 | a283a9eb | 11 个明确场馆 |
| a5c967f | 16ebde67 | 年度热力图和本机筛选 |
| 5712812 | 6c7d7ee7 | 年份与类型联动 |
| ce857e5 | 5a988404 | 键盘导航与对比度 |

本机数据、语言、布局、构建、HTTP、模拟查询及月历测试通过。切换时核对 235 首、592 场、164 场有歌单，未补 10 个场馆。详见文末各次验收及回退基线。未接入合作日历，不改变生产配置。跨 PC 先读 AGENTS.md，使用下方安装步骤，加跑 node tests/calendar.mjs 和构建后的 python tests/calendar-ui.py（需 Playwright Python 及 Chrome，仅用模拟数据）。

## V1.1 Open Archive · 正式版历史基线

### 正式发布基线

应用提交 a1e8fa2，构建 10587eb5，版本 1.1.0-beta.1。后续仅改说明时构建编号不变。main 对应 [正式站](https://riconotorico.live/)，beta 对应[受保护预览](https://rico-archive-git-beta-xiami4.vercel.app/)。接手时先核实远端和 [线上版本](https://riconotorico.live/api/v1/meta)，不要仅凭本文判断部署状态。

## 另一台 Windows PC

先读 AGENTS.md。旧仓库曾重建公开历史，优先在新目录克隆，保留旧目录和未提交工作。不要合并旧历史、推送旧标签或上传旧资料。使用 Node.js 22.16 或兼容版本（本轮使用 24.13.1），在空闲父目录执行：

```powershell
git clone --branch beta https://github.com/toricoxiami/rico-archive.git rico-archive-beta
Set-Location rico-archive-beta
git status -sb
git branch -avv
git ls-remote origin refs/heads/main refs/heads/beta
npm.cmd ci --include=dev
npm.cmd test
node tests/calendar.mjs
node tests/lang.mjs
node tests/beta.mjs
node tests/quota-model.mjs
npm.cmd run build
node tests/http.mjs
node tests/query-http.mjs
```

已确认同一历史的干净 beta 可用 git fetch origin 后 git pull --ff-only origin beta。有分叉先停下核对。在新目录执行 npm.cmd ci 会重建 node_modules。可选浏览器测试 python tests/calendar-ui.py 需先构建并安装 Chrome 和 Playwright Python（已测 Python 3.14.3、Playwright 1.65.3）。可选共享限流测试 node tests/shared-limit.mjs 需要 fakeredis[lua]。不要压测上游。后续先在 beta 验收，每次发布 main 需另行确认。

代码不含本机到场记录。转移前按[迁移说明](docs/transfer.md)分别从原域名、预览和离线文件导出，在目标端预览再合并。不要把备份、凭据或资料原件加入 Git。离线文件不随线上发布更新，按需本地生成。

## 数据状态和后续事项

- 592 场活动、234 条曲目、164 场有歌单。2026 年 80 场中 61 场有歌单，其中 17 场部分收录。新增 1 月 24 日两场、5 月 3 日及 8 月 1 日，另校对七场。原曲 202 与 58、64 分开。151 保留旧名搜索。
- 继续核实 7 月 25 日 M7/M8 独唱归属、8 月 1 日另两曲是否生唱、香港两场清唱长度。证据私下保管。未确认不补，勿将原帖、账号、图片或整份贡献清单提交入库。
- [API、许可和限流预案](docs/open-archive.md)。歌单和演出关联白名单为空，个人查询不开放。静态缓存仍消耗请求及传输额度。防火墙仅本机模拟，未启用。先看实际用量，勿改套餐、DNS 或保护权限。
- 继续核实实体设备迁移、反馈巡检及搜索引擎实际收录。生产仅正式域名开放公开页，预览保持登录保护。回归检查 /stats 禁止索引、个人 API 不缓存、/maintenance 关闭。
- 必要时从 137cae0 建独立分支复核上一版，遵循发布授权，不强推、不重置共享分支。该版本关闭目录 API 和索引，回退时注意差异。

## Beta · 档案筛选 7df82112

歌曲分类、发行作品和出演年份显示搜索命中数，切换视图与年份保留关键词。历年出演按日本日期统计至今天，下拉年份包括已公布日程。待补清单维持全站口径。四语、144 布局、数据、构建和 HTTP 验收通过。未合并 main。

## Beta · 两层歌曲分类 0e771955

235 首，29 张关联发行作品。个人 95、BanG Dream! 37、角色 52、组合与企划 9、翻唱 32、特殊 4、待确认 9。三首跨分类。新增 203 Welcome to Delicious Party ～Remix for Rico Sasaki～，见 docs/maintenance.md。听歌图鉴已确认曲库为 189 + 37。未修改现场记录。数据、四语、beta、构建、HTTP 及 Chrome 320/360/390/1100 宽度筛选与详情测试通过。未合并 main。

## Beta · 0th LIVE 32a11178

333643 的站内标题去掉音乐祭前缀，保留原始快照。905、906 的演唱名义同 Ave Mujica，仍为翻唱。回归覆盖歌曲出演履历。

## 2026-12-30 · beta · 出演月历与年度统计 · cdc11746

/appearances?view=month 支持切月、筛选、同日分场、歌单状态与本机到场星标。年度统计可点月份。日历按档案日期汇总，592 场、443 天、136 个多场日。Chrome 四语四主题共 16 组，模拟本机记录，未接外部日历。
通过 npm test、node tests/calendar.mjs、node tests/lang.mjs、node tests/beta.mjs、npm run build、node tests/http.mjs、python tests/calendar-ui.py。未验真机和登录态预览。回退基线 dc9a8b1，需要回退时用 git revert，不重置共享分支。

## 2026-12-30 · beta · 出演场馆复核 · a283a9eb

依据活动标题补齐 11 场 AKIHABARAゲーマーズ本店，场馆待查 10 场，无合并。按日期和规范化标题比对未见完全相同的活动。8dd9f62 已确认 Vercel 成功，匿名访问预览返回 302。
通过 npm test、node tests/calendar.mjs、node tests/lang.mjs、node tests/beta.mjs、npm run build、node tests/http.mjs、python tests/calendar-ui.py。未验真机和登录态预览。回退基线 8dd9f62，需要回退时用 git revert，不重置共享分支。

## 2026-12-30 · beta · 年度热力图与个人日历 · 16ebde67

年度卡片按天显示场次数，点月份进入月历。只看我去过的模式在当前页面内存筛选，个人月份及记录不写入查询参数。Chrome 模拟闰年单场记录，核对 366 天与三场日，16 组均通过。3fe1739 已确认 Vercel 成功。
通过 npm test、node tests/calendar.mjs、node tests/lang.mjs、node tests/beta.mjs、npm run build、node tests/http.mjs、python tests/calendar-ui.py。未验真机和登录态预览。回退基线 3fe1739，需要回退时用 git revert，不重置共享分支。

## 2026-12-30 · beta · 年份和类型组合筛选 · 6c7d7ee7

年份筛选独立于歌单和专场，可与搜索叠加。旧年份链接仍可用。重置清除本机筛选，月历以 × 标识场次数。已核实 2026 年有歌单 61 场，限定年份不跨年。a5c967f 已确认 Vercel 成功。
通过 npm test、node tests/calendar.mjs、node tests/lang.mjs、node tests/beta.mjs、npm run build、node tests/http.mjs、python tests/calendar-ui.py。未验真机和登录态预览。回退基线 a5c967f，需要回退时用 git revert，不重置共享分支。

## 2026-12-30 · beta · 月历键盘浏览 · 5a988404

左右方向键跳至相邻出演日，Home / End 跳至当月首末出演日。年度卡片切换后聚焦月标题，悬停保留热力色差。16 组浏览器验证通过，未在真实读屏软件中验证。5712812 已确认 Vercel 成功。
通过 npm test、node tests/calendar.mjs、node tests/lang.mjs、node tests/beta.mjs、npm run build、node tests/http.mjs、python tests/calendar-ui.py。未验真机和登录态预览。回退基线 5712812，需要回退时用 git revert，不重置共享分支。

## 2026-12-30 · beta · 精确场馆筛选 · a96d9ab5

出演详情可查看同场馆的全部活动。557 场具名场所、233 个名称，按原名筛选，不合并分厅。未公开、线上、仅城市及模糊地点留在全量列表。三越劇場 8 场刷新与 16 组浏览器测试通过。0c8e2ac 的真实 Beta 已验构建、年度到月历、昼夜场、署名和专辑轨次。内存 Redis 共享限流测试通过。
通过 npm test、node tests/calendar.mjs、node tests/lang.mjs、node tests/beta.mjs、npm run build、node tests/http.mjs、python tests/calendar-ui.py。未验真机和登录态预览。回退基线 0c8e2ac，需要回退时用 git revert，不重置共享分支。

## 2026-12-30 · beta · 日历日期边界 · 12031d5b

日历排除日期缺失与无效日期，按场次编号去重。当前 592 条日期均有效。触控模拟和键盘测试覆盖 28、29、30、31 天月份、旧年份链接及详情到场馆筛选。月历呈现前立即计数的测试改用等待目标天数。c7c0d75 已确认 Vercel 成功。
通过 npm test、node tests/calendar.mjs、node tests/lang.mjs、node tests/beta.mjs、npm run build、node tests/http.mjs、python tests/calendar-ui.py。未验真机和登录态预览。回退基线 c7c0d75，需要回退时用 git revert，不重置共享分支。
