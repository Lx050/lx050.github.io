# maniforld.com

站点品牌为 maniforld；页面标题统一为「页名 · maniforld」，文章页为「文章名 · maniforld」。GitHub 账号仍是 Lx050。

个人站点，GitHub Pages 发布（Jekyll 构建，Cloudflare 代理），域名见 `CNAME`。纯静态，无打包步骤：仓库里的 HTML、`assets/`、`vendor/`、`data/` 就是线上文件。

## 页面

| 路径 | 内容 |
|---|---|
| `index.html` | 作品集首页；带 `?read=`、`?courtyard=`、`?chapter=`、`?architectureQA=` 的旧链接跳转到 `island.html` |
| `works/` `writing/` `journey/` `photos/` | 作品、文章、经历、照片 |
| `writing/<id>/` | 文章页，由 `content/essays/<id>.md` 生成，不要手改 |
| `world.html` | 灯港：按作品分区的 3D 港口，作品集的 3D 入口 |
| `island.html` | 旧庭院：默认是海陆空探索世界，`?courtyard=1` 是原平面庭院；主脚本在 `assets/island/island-main.js`，检查脚本经 `docs/island-source.cjs` 把它拼回页面再读 |
| `courtyard-2025.html` | 数字庭院：早期的平面庭院 |
| `garden.html` | 夜游小园：早期的二维园林 |
| `editorial.html` | 旧主页：2026-09-21 前的首页 |

## 资源目录

| 目录 | 归属 |
|---|---|
| `assets/portfolio/` | 作品集各页与灯港（`world.html`）共用的样式、脚本、字体 |
| `assets/essay/` | 文章页样式与脚本 |
| `assets/island/` | 旧庭院（`island.html`）专用的全部脚本与样式；模块以全局 `window.Island*` 互相引用。地点清单只在 `assets/island/links.js` 一处 |
| `assets/readings/` `assets/models/` `assets/audio/` `assets/photos/` `assets/share/` | 阅读室文本、3D 模型、音乐、照片、分享卡片 |

数据只在 `data/` 里改，说明见 [data/README.md](data/README.md)。`data/cv.private.json` 已 gitignore，不提交。

## 本地预览

    python3 -m http.server 8874

打开 http://localhost:8874/ 。3D 页面需要 WebGL；不要直接双击 HTML 打开，浏览器会拦截模型请求。

## 生成文件

改了源文件后运行：

    tools/regenerate.sh          # 文章页、旧庭院细节加载器、探索世界烘焙、资源版本号，最后跑静态检查
    tools/regenerate.sh --all    # 另外重画文章插图、重建字体子集、重渲分享卡片（需要 fonttools、Playwright）

| 生成物 | 来源 | 工具 |
|---|---|---|
| `writing/*/index.html` | `content/essays/*.md` | `tools/build-essays.py` |
| `content/essays/art/*.svg` | 程序化笔触 | `tools/essay-art.py` |
| `assets/share/*.jpg` | 页面标题与封面 | `tools/share-cards.js` |
| `assets/portfolio/fonts/*` | 站内全部用字 | `tools/portfolio-font-subset.py` |
| `assets/island/detail-loader.js` | 十个延后加载的建筑细节脚本 | `tools/make-detail-loader.cjs` |
| `assets/island/exploration-journeys.js` 中的 `BAKED`、`assets/island/exploration-roads.js` | 在无头 Chromium 中实际运行 `island.html` 算出的路网 | `tools/bake-world.cjs` |
| 每个页面里 CSS/JS 链接的 `?v=` | 文件内容哈希 | `tools/stamp-assets.py` |
| `assets/island/*-detail.js` | Blender 建模 | `tools/model-*.py`（需要 Blender，不在 regenerate 里） |

烘焙按输入加键：输入变了而没重烘，页面会忽略旧烘焙、现场计算，只是加载变慢，结果不变。

CSS/JS 被 CDN 缓存数小时，HTML 只缓存 10 分钟，所以每个资源链接都带内容哈希；改了资源却没重打版本号，访客会拿到旧文件。`tools/stamp-assets.py --check` 会列出过期的版本号。

## 检查

    node tools/run-checks.cjs            # 全部：静态检查 + 48 个维护中的 docs/*.cjs
    node tools/run-checks.cjs --static   # 只跑数据、版本号、烘焙（几秒）
    node tools/run-checks.cjs exploration-world-check   # 单个

CI 使用 Node 24、Python 3.12 和带 Chromium 的 Playwright。运行 `npm ci --ignore-scripts` 和 `./node_modules/.bin/playwright install chromium`；部分检查读取历史提交，需在完整 clone 中运行。

GitHub Actions 在 PR、main、ccr-*、claude/* 推送及手动运行时先执行上述检查，再构建并测试 Jekyll 产物。只有本仓库 main 可以发布，且必须先把 Pages 发布源切换到 GitHub Actions。详见[切换、验证与回退清单](docs/pages-release.md)。

`docs/` 下其余检查脚本在 `tools/run-checks.cjs` 的 `RETIRED` 表里逐个写明了停用原因，多数是把源码逐字节冻结在某个旧提交上的回归检查，之后任何修改都会让它失败。新增检查必须加入两张表之一，否则运行器报错。

## 不发布的目录

`_config.yml` 把 `docs/`（开发记录、检查脚本、预览图）、`tools/`、`content/`、`qa-results/`、本文件和 `data/` 中的说明与示例排除在站点之外。

## 已知限制

- three.js 固定在 r128（`vendor/`），使用非模块的 `examples/js` 加载器与后期处理。
- 3D 页面在云端 Chromium 软件渲染下测试过，没有在真机 Safari 或硬件 GPU 上测过帧率。
