# 1.1.0 冻结基线与 P1 验收清单

2026-12-30 · 仅供换机交接。本轮没有发布、回退或安排公告。

| 项目 | 核对结果 |
|---|---|
| 冻结标签 | [freeze-1.1.0-ed5daca](https://github.com/toricoxiami/rico-archive/tree/freeze-1.1.0-ed5daca) |
| 应用提交 | ed5daca1ef887a661afce90a6e15972771f31447 |
| 受保护 beta | [固定入口](https://rico-archive-git-beta-xiami4.vercel.app/) · 1.1.0 · 3b55136a · 594 场、235 首、164 场有歌单 |
| 当时的 main | 7f03206d786b8bc67907cc560893e93d7c400ce3 · 1.1.0-beta.1 · 10587eb5 |

## 换机核对

先读 [AGENTS.md](../AGENTS.md)。已有同一历史的干净 beta 工作区可执行以下命令。有本地改动、旧历史或分叉时先保留现场，不强制重置。新设备可在空目录执行 `git clone --branch beta https://github.com/toricoxiami/rico-archive.git rico-archive-v11` 后进入仓库。

```powershell
git status -sb
git fetch origin tag freeze-1.1.0-ed5daca
git pull --ff-only origin beta
git rev-parse freeze-1.1.0-ed5daca
git diff --name-only freeze-1.1.0-ed5daca HEAD
```

标签应指向上表完整提交。本轮差异仅 HANDOFF.md 与本清单。若出现其他差异，先核对后续提交。冻结标签保留不移动。需要独立复核时，在未占用路径执行 `git worktree add --detach ../rico-check-110 freeze-1.1.0-ed5daca`。本地候选备份已隔离恢复并通过完整性检查，原生产备份也已验证。私有备份、浏览器记录和环境配置不随仓库同步。

## 已通过

- [x] 本地日本时间 2027-01-01 00:01 跨年显示。Edge 触控模拟覆盖中文 320、日语 360、韩语 390、英语 430 像素。侧栏、月历选日、曲库升序与刷新、待核实 3 首均正常。
- [x] 模拟 Eventernote 格式错误、空记录、404 和 429。倒计时及错误提示正常，未写入本机参加记录，未使用真实账号。
- [x] 四语入口的 Open Graph 和 X 大图标签完整，说明共用日文。[黑胶封面](../public/rico-share.png) 为 1200×630，正式域名图片与冻结文件哈希相同。
- [x] 意见箱公开页可访问。四语公告主帖及首条回复已在原设备拟好并预检长度，未上传草稿、未发送或定时发布。

## 回家后继续

- [ ] 登录受保护 beta，核对 [版本接口](https://rico-archive-git-beta-xiami4.vercel.app/api/v1/meta) 与上表，再用 Android 真机复测侧栏、1 月 10 日月历、曲库排序刷新及个人记录入口。
- [ ] 用原管理账户核对 Google 表单是否接收回复、绑定的回复表和协作者权限。保留原链接，不重复提交或新建替代表单。
- [ ] 检查 X、LINE 实际预览裁切及缓存。只用正式站首页链接，避免分享含用户名的查询网址。无需发送帖子。
- [ ] 核实小鸟公开使用许可及第三方资料再分发范围。发布前复核生产分支、回退目标和额度，另行确认发布授权。独立离线版尚未更新。

[1.2.0 首页规划](homepage-1.2.0.md) 另期处理。
