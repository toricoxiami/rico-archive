## 2026 个人歌单复核 · beta 10587eb5

三场演出使用原曲编号 202（1 月昼夜、9 月 20 日），保留 58、64。曲目 151 已规范并兼容旧标题。7 月 25 日归属、8 月 1 日另外两曲及香港清唱时长待核。API 歌单白名单保持为空。上次构建记录见下。

# V1.1.0-beta.1 · 开发交接

beta 构建 47657ec4，基线 137cae0。仅更新 beta，未动 main、正式站、防火墙、DNS 或离线包。其他电脑在干净 beta 上 git pull --ff-only origin beta。回档在新分支从基线复核，按需 revert 本次提交，不重置共享历史。

本地静态构建、四语、HTTP、模拟查询、内存 Redis 通过。补测 node tests/query-http.mjs、node tests/quota-model.mjs、node tests/shared-limit.mjs（需 fakeredis[lua]）。[发布前检查](docs/open-archive.md)包括真实缓存、额度及经过验证的搜索引擎豁免。未授权歌单不得加入 API 白名单。

# 项目维护

正式站使用 main，开发预览使用 beta。先验收 beta，经明确授权后再同步 main。开发与测试见 [README](README.md)。

公开历史已重新建立。旧副本请先单独保存未提交工作，再重新克隆。不要合并旧历史、推送旧标签或上传内部交接、证据台账和原始快照。个人到场记录另行备份迁移。

待核验事项包括实体设备跨端迁移、定时巡检的实际执行及第三方资料的再分发范围。
