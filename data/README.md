# data/ — 站点的唯一数据源

作品集首页、3D 灯港和以后的履历页都只从这里读数据。改内容只改这里，页面不写死任何作品或履历信息。

| 文件 | 内容 | 公开地址 |
|---|---|---|
| `works.json` | 作品目录：方向、标签词表、36 件作品 | `https://maniforld.com/data/works.json` |
| `media.json` | 媒体登记表：截图、模型、音频、视频，含尺寸、alt 文本、署名与许可 | `https://maniforld.com/data/media.json` |
| `cv.json` | 履历：个人信息、机构、经历/教育/获奖/论文/专利/软著/证书、按用途的视图 | `https://maniforld.com/data/cv.json` |
| `cv.example.json` | 虚构示例（张三），演示每类记录怎么写；页面不读取 | — |
| `cv.private.json` | 手机号、住址等私密信息，**已 gitignore，永不提交**；只在本地生成 PDF 时合并 | — |
| `schema/*.schema.json` | 结构定义（JSON Schema 2020-12），编辑器据此自动补全和提示 | — |

改完运行：

```sh
python3 tools/data-check.py --example   # 0 error 才能发布；warn 是待填内容
python3 tools/portfolio-font-subset.py <Noto Serif SC 所在目录>   # 有新汉字时重建字体子集
```

## 规则

**语言与事实分开。** 需要翻译的字段写成 `{"zh-Hans": "…", "en": "…"}`，两种语言都必填；各语言相同的（产品名、编号、技术名词）直接写字符串。级别、名次、状态等写成代码（`national`、`gold`、`granted`），由页面按语言和文化翻译成文字。

**国际标准格式。** 日期 ISO 8601（`2025`、`2025-11`、`2025-11-02`，精度随写法；`"end": null` 表示至今）；国家 ISO 3166（`CN`）；语言 BCP 47（`zh-Hans`）；许可证 SPDX（`CC-BY-SA-3.0`）；论文写 DOI，专利写申请号/公开号/授权号原文；机构可附 ROR 或 Wikidata。

**稳定 id。** 小写字母、数字和连字符。发布后不改名；必须改时把旧 id 放进 `aliases`。约定前缀：

| 前缀 | 用于 |
|---|---|
| 作品 id（如 `huayun`） | `works.json`；也是 `world.html#huayun` 的锚点 |
| `shot-` `video-` `model-` `audio-` `doc-` | `media.json` |
| `org-` | `cv.json` 的机构 |
| `exp-` `edu-` `award-` `pub-` `patent-` `swc-` `cert-` | `cv.json` 的记录；也是履历页的锚点（`/cv/#award-2025-xxx`） |

**引用只写一个方向。** 履历记录用 `"works": ["huayun"]` 指向作品；“这件作品得过什么奖”由加载器反向算出（`work.records`），不在 `works.json` 里重复写。作品用 `media.cover / video / model / gallery` 引用媒体 id，不写路径。

**媒体存放。**

| 资源 | 存放 | `src` 写法 |
|---|---|---|
| 截图、海报帧、缩略图（WebP，几十 KB） | 本仓库 | `repo:assets/portfolio/shots/huayun.webp` |
| 视频、证书扫描、大文件 | Cloudflare R2（`media.maniforld.com`） | `r2:works/huayun/demo.v1.mp4` |

域名只在 `media.json` 的 `bases` 里配置一次。文件名带版本号（`v1`、`v2`），替换时发新文件、改引用，不覆盖旧文件（可以永久缓存）。图片和视频必须有中英文 `alt`；证书类上传前打码并标 `"redacted": true`。视频规格：H.264 MP4（可加 WebM 变体），720p，静音可循环的演示片段 2–4 MB，附海报帧。

**履历记录的写法。** 经历的 `kind`：`employment`、`internship`、`research` 必须写机构 `org`；`activity`（社团、社区活动）、`volunteer`、`project`（个人或团队项目，必须写 `title`）可以不写。在读的学历写 `"end": null` 加 `"expectedEnd": "2028-06"`。技能写在顶层 `skills`，按组列出，工具名直接写字符串。队友、指导老师等他人的姓名和联系方式不写进公开文件。

**用途靠视图，不复制数据。** `cv.json` 的 `views` 只选择和排序记录 id（支持 `award-*` 前缀匹配），求职版、学术版、某次申报版共用同一份记录。

**公开与私密。** 本仓库公开，`cv.json` 里的一切都会公开。`tools/data-check.py` 会拦下看起来像手机号、身份证号、街道地址的内容，以及 `phone`、`address` 这类字段。

## 在页面里读取

```html
<script src="assets/portfolio/data.js"></script>
<script>
PORTFOLIO_READY.then(P => {
  P.works            // 已按当前语言取好文本；w.cover / w.model 是解析后的媒体（含 url、alt、尺寸）
  P.work('huayun').records   // 指向这件作品的履历记录
  P.media('audio-guqin-yangguan-sandie').credit
  P.cv.view('default').sections   // 按视图分组、按时间倒序的记录
});
// 另一种语言：PORTFOLIO_DATA.load({ locale: 'en' })
</script>
```

外部程序可以直接读取上面的公开 JSON 地址。
