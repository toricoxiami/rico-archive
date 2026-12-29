# V1.0 接手指南

这是佐々木李子的非官方音乐与演出档案。用户提供方向，开发者负责实现和验证。仓库已公开，正式站使用 main。所有分支、测试与交接文档均按公开内容审查。不得提交粉丝身份、个人原帖、私有台账或后台记录。

先读 [当前进度](HANDOFF.md)、[维护约定](docs/maintenance.md) 和 [运行说明](README.md)。检查 git status 和最近提交。工作区干净时可用 git pull --ff-only 同步，出现分叉先检查两边变更。保留未提交工作，不强推。

修改数据或界面后按 README 验收，更新相关索引及交接进度。避免提交个人到场记录、登录信息、环境配置和浏览器资料。历史交接和原推索引只用于追溯，不能据此重复导入。

## 跨端同步（用户约定）
每轮功能或数据改动在 beta 上完成。动手前 git fetch origin 并核对工作区，干净时 git pull --ff-only。运行 npm test、node tests/lang.mjs、npm run build、node tests/http.mjs。日常直接修改源码，运行 node tests/beta.mjs，推送 beta 后使用固定的 Vercel 分支预览网址测试，方便保留浏览器本地记录。离线版仅在大版本更新或用户明确要求时运行 npm run sync:offline 生成，届时运行 node tests/beta.mjs --offline 核对构建编号。
审核差异，排除个人数据与凭据，提交并推送 origin beta。确认远端提交一致及 GitHub 中该提交的 Vercel 状态。未确认部署时明确标记。保留预览保护，不合并 main 或公开发布。其他设备需拉取 beta 或使用最新预览。个人到场记录仅通过用户主动备份与合并迁移，禁止随代码同步。
