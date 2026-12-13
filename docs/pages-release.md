# 数字庭院的 Pages 发布

唯一的仓库工作流是 [checks](../.github/workflows/checks.yml)。**只有 Pages 的 Source 已设为 GitHub Actions 时，这条链才是生产门禁。** 从分支发布时，GitHub 自带的 pages build and deployment 仍能独立上线，不能把这时的 checks 成功当成发布前验证。

## 每一轮做什么

1. checks 用完整 Git 历史和锁文件运行静态检查、全部维护中的 docs 检查。
2. build 必须等待 checks 成功。在全新检出上由 GitHub 的 Jekyll 构建器读取 `_config.yml`，只检测和打包 `_site/`。不把生成器、测试、原稿、开发依赖、示例或私有简历带上站。
3. PR、非 main 分支、其他仓库不打发布包，不运行发布源检查或部署。只有本仓库 main 的 push / 手动运行可上传该轮对应的独立制品。重跑失败的部署时沿用原包；过期后重跑全流程。
4. publishing-source 只读查询 Pages，遇到 legacy 跳过部署，未知模式或读取失败则报错。deploy 是唯一拥有 Pages 写权限和 OIDC 的作业；它不检出项目，只部署本轮已通过检查的制品。环境审批结束后，再次核对 main 最新 SHA、发布源和域名。不会从旧运行回滚，也不会主动取消正在上线的版本。

## 切换清单（仓库管理员，单独操作）

1. 先验证 PR 的 checks 和 build。确认 Settings → Environments → github-pages 仅允许 main 部署；建议将 checks 和 build 设为 main 的必需状态检查，并保护工作流改动。记录原 Pages 设置、域名、HTTPS 和当前稳定 SHA。仓库文件不会替你修改这些设置。
2. 暂停无关合并，等旧的 Pages 发布完成。确认 Settings → Pages 的自定义域名仍是 `maniforld.com`，再把 Build and deployment → Source 从 Deploy from a branch 改为 GitHub Actions。**不新建另一个模板工作流**。保留 CNAME 文件，但在 Actions 模式中它不能取代域名设置。无需改 DNS。
3. 合并已验证的 PR，观察 main 对应的 checks → build → publishing-source → deploy。若 PR 已经先合并过，切换后在 Actions → checks → Run workflow 选择 main，完整运行一次。不要重跑旧的分支发布。
4. 核对只有这条链创建新部署，部署记录 SHA 与 main 一致；检查 HTTPS、首页、/world.html、/island.html、/?courtyard=1 和一篇文章，确认 /tools/run-checks.cjs 与 /docs/pages-release.md 返回 404。CDN 可能短时保留旧 HTML，核对具体页面和资源内容，不只看 HTTP 状态。
5. 回退首选 revert 问题提交，经同一条链重新发布。确需恢复原发布源时，先暂停变更，等所有部署结束，核实 main 为可发布版本，再还原原分支和目录并验证域名。恢复分支发布后不再有这条上线前门禁。

## 回归范围

`npm ci --ignore-scripts` 后安装匹配的 Chromium（`./node_modules/.bin/playwright install chromium`），运行 `npm test`。如本机已有可用的无头 Chromium，可用 `CHROMIUM_PATH` 指定路径。对 Jekyll 已构建的目录运行 `npm run test:pages` 或 `node tools/check-pages.cjs 路径`；追加 `--files-only` 可单查目录。

页面测试只从产物读取文件，不访问线上站点。检查手机宽度首页内容、桌面灯港目录、手机探索地图及道路烘焙、旧链接跳转后的桌面平面庭院地图；两种模式都要求实际 WebGL 出帧，并核对地图入口与对应模式的清单。抽查平面庭院作品区、服务区的地面和嵌线相对**渲染三角面**的 52 / 68 mm 偏移，不以旧解析地形或固定场景字节作为基准。

这是 Chromium 软件渲染的交互和几何检查，不是逐像素视觉比较。没有覆盖每个机位、贴图美感、全部碰撞路线、真实触控、移动 Safari、硬件 GPU 性能、生产 DNS 或 CDN。原先停用的冻结快照、Blender 和历史发布验收脚本仍在 RETIRED 表中，不能算作通过。

参考：[自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) · [切换发布源](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Pages API](https://docs.github.com/en/rest/pages/pages)
