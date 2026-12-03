/*
 * Lx050 作品数据：作品集首页（index.html）与 3D 场景（world.html）共用。
 * 来源：Cloudflare 账号下 maniforld.com / hyxs.art 的 DNS、Workers、Pages 项目，
 * 以及 2026-12-03 对每个公开入口的实测（标题、描述、可访问状态）。
 *
 * status: live = 公开可访问；login = 仅登录入口公开；internal = 内部/测试；code = 只有后端代码，没有公开页面
 * featured: 首页精选的顺序；shot: 线上截图（assets/portfolio/shots/{id}.webp 与 {id}-s.webp）
 * host:   部署位置（GitHub Pages / Vercel / Cloudflare Pages / Cloudflare Worker / Cloudflare Tunnel）
 */
(function () {
  const DISTRICTS = [
    { id: 'heritage', name: '古艺新生', en: 'Heritage × AI', color: '#a8643f', pigment: '赭石', lamp: '#e39a5c', blurb: '用模型修复古画、拓片与书法，让文物的细节被重新看见。' },
    { id: 'tools', name: '工具与平台', en: 'Tools & Platforms', color: '#3e6a8a', pigment: '石青', lamp: '#6fb3d9', blurb: '标书、专利、排版、企业协同：把重复的文书工作交给系统。' },
    { id: 'care', name: '陪伴与照护', en: 'Care', color: '#5d8a6c', pigment: '石绿', lamp: '#8fcf9a', blurb: '面向长者和家人的守护产品，以及背后的实时中继服务。' },
    { id: 'play', name: '游戏与互动', en: 'Play', color: '#b98d32', pigment: '藤黄', lamp: '#f0c050', blurb: '网页里的 3D 小游戏、合成游戏和文旅互动 H5。' },
    { id: 'writing', name: '人物与长文', en: 'Writing', color: '#6a6290', pigment: '黛', lamp: '#b5a3e8', blurb: '十篇长文：一座城、一群人，和与 AI 同行的两年。' },
    { id: 'infra', name: '自托管与基础设施', en: 'Infrastructure', color: '#77736b', pigment: '墨', lamp: '#a9a69e', blurb: '支撑以上作品的 Workers、隧道与自托管服务。' }
  ];

  const W = [
    // ── 古艺新生 ──────────────────────────────────────────
    { id: 'huayun', featured: 1, d: 'heritage', name: '画韵新生', tag: 'AI 传统艺术修复与创作平台',
      desc: '用 SGRGAN、DCADif、Relic2Contour 等模型修复古画、壁画与碑刻，并生成书法作品；馆藏覆盖五类艺术媒介。',
      url: 'https://huayun.maniforld.com', alt: 'https://hyxs.art', host: 'Cloudflare Tunnel', status: 'live', stack: ['AI 修复', 'Web 平台'] },
    { id: 'rubbing', featured: 3, d: 'heritage', name: '从拓片到知识网络', tag: '画韵新生 · 碑帖研究工作流',
      desc: '面向碑帖与拓片研究的可追溯工作流：原件冻结、外部比对、非生成式可读性增强，再到与来源关联的知识提案。',
      url: 'https://rubbing.maniforld.com', repo: 'Lx050/rubbing-to-knowledge', host: 'GitHub Pages', status: 'live', stack: ['研究', '知识图谱'] },
    { id: 'moxi', d: 'heritage', name: '墨息', tag: '书法交互系统',
      desc: '把书法生成、笔画/结构/语义标注与数据管理连成一条线：生成、标注、归档三段工作流。',
      url: 'https://moxi.maniforld.com', repo: 'Lx050/moxi', host: 'Vercel', status: 'live', stack: ['书法生成', '标注'] },
    { id: 'mosheng', featured: 2, d: 'heritage', name: '墨生 Mosheng', tag: 'AI 古画修复 · 原生 iOS',
      desc: '原生 iOS 应用，修复过程分微吸、成像、补缺、润展四阶段；附 58 秒演示、应用实拍与比赛材料。',
      url: 'https://mosheng.maniforld.com', repo: 'Lx050/mosheng-ios-public', host: 'Vercel', status: 'live', stack: ['iOS', 'Swift'] },
    { id: 'zhiyou', featured: 5, d: 'heritage', name: '智游文境', tag: '基于文化遗产的 AI 游戏工坊',
      desc: '上传文物、人物与场景素材建成知识库，AI 自动生成点击式解谜游戏：收集青铜器、甲骨文等文物线索，与豆包驱动的 NPC 自然对话。',
      url: 'https://zhiyou.maniforld.com', repo: 'Lx050/zhiyou', host: 'GitHub Pages', status: 'live', stack: ['React', 'AI NPC', '知识库'] },
    { id: 'stele', featured: 4, d: 'heritage', name: '无名碑', tag: '《山河有迹》',
      desc: '一块只容百字的余石，一次关于“留下谁”的取舍。',
      url: 'https://stele.maniforld.com', repo: 'Lx050/nameless-stele', host: 'Vercel', status: 'live', stack: ['互动叙事'] },

    // ── 工具与平台 ────────────────────────────────────────
    { id: 'biaoshu', d: 'tools', name: '知虾 AI 标书', tag: '标书智能生成系统',
      desc: '投标文件的生成、评审与协作平台，Web 端提供账号体系与邮件通知。',
      url: 'https://biaoshu.maniforld.com', host: 'Cloudflare Tunnel', status: 'login', stack: ['AI 写作', 'SaaS'] },
    { id: 'skills', d: 'tools', name: '标书 Skills 分发站', tag: 'Cloudflare Access + Worker',
      desc: '投标资格、商务响应、报价、递交、业绩等 Skill 的目录与下载站；Access 白名单鉴权，配套审阅与缺口追踪页面。',
      url: 'https://skills.maniforld.com', host: 'Cloudflare Worker', status: 'login', stack: ['Workers', 'Access', 'R2'] },
    { id: 'lianzhengrong', featured: 7, d: 'tools', name: '链证融', tag: '企业经营与产业协同 Agent',
      desc: '以真实企业资料为依据：理解企业、识别经营问题、匹配资源、推进任务并验收结果；企业资料按账号隔离。',
      url: 'https://lianzhengrong.maniforld.com', host: 'Vercel + Worker', status: 'live', stack: ['Agent', '多租户'] },
    { id: 'patent', d: 'tools', name: '金陵专利局', tag: 'Jinling Patent Bureau',
      desc: '关键词 → 技术分类 → 检索 → 鉴定书四阶段工作台，专利与商标结果归入项目档案。',
      url: 'https://patent.maniforld.com', host: 'Cloudflare Tunnel', status: 'live', stack: ['检索', '文书生成'] },
    { id: 'editor', d: 'tools', name: '我的排版助手', tag: '公众号排版 + 微信 API 代理',
      desc: '四类刊发模板，沿输入、编辑、预览组织排版；配套 Worker 代理微信素材上传与草稿箱接口。',
      url: 'https://editor.maniforld.com', repo: 'Lx050/wx-layout', host: 'Tunnel + Worker', status: 'live', stack: ['编辑器', 'Workers'] },
    { id: 'pd', d: 'tools', name: '我嘞个豆', tag: '拼豆图纸工作台',
      desc: '把图片转成拼豆图纸的工作台；生产部署由一个 Worker 校验 GitHub 事件后转发给 Vercel。',
      url: 'https://pd.maniforld.com', host: 'Vercel + Worker', status: 'live', stack: ['图像处理', 'CI 中继'] },
    { id: 'xika', d: 'tools', name: '席卡生成器', tag: '输入名字即出 PDF',
      desc: '输入姓名，自动生成 A4 对折席卡 PDF，中英文名通用，可直接打印。',
      url: 'https://xika.maniforld.com', repo: 'Lx050/xika-namecard', host: 'Cloudflare Pages', status: 'live', stack: ['PDF', '纯前端'] },
    { id: 'smarthub', d: 'tools', name: '智能枢纽服务平台', tag: 'SmartHub',
      desc: '综合服务枢纽平台，当前线上为应急模式页面。',
      url: 'https://smarthub.maniforld.com', host: 'Vercel', status: 'live', stack: ['平台'] },
    { id: 'aimap', d: 'tools', name: 'AI-MAP', tag: '物流大模型平台',
      desc: '“撸串通道”物流场景的大模型平台。',
      url: 'https://aimap.maniforld.com', host: 'Cloudflare Tunnel', status: 'live', stack: ['大模型', '物流'] },

    // ── 陪伴与照护 ────────────────────────────────────────
    { id: 'nuanling', featured: 6, d: 'care', name: '暖聆', tag: '家人守护台',
      desc: '以设备状态、家人留言与回应为中心的家庭界面；面向长者的 App 演示提供看、听、说、聊四项大尺寸操作。',
      url: 'https://nuanling.maniforld.com', repo: 'Lx050/nuanling-web', host: 'GitHub Pages', status: 'live', stack: ['适老化', 'Web + App'] },
    { id: 'reme', d: 'care', name: 'Reme', tag: '家庭照护与实时中继',
      desc: '家庭采集、匿名骨架/事件与家人关注；三个 Worker 负责 WebSocket 观看、活动与场景识别、危险语音和每日摘要。',
      url: 'https://reme.maniforld.com', host: 'Tunnel + Workers', status: 'live', stack: ['WebSocket', 'Durable 中继', '多模态'] },

    // ── 游戏与互动 ────────────────────────────────────────
    { id: 'games3d', featured: 8, d: 'play', name: '3D 游戏合集', tag: 'Three.js 网页游戏',
      desc: '三个纯前端 3D 网页游戏：鹈鹕骑自行车、运输船穿越火线、卡丁车竞速。',
      url: 'https://xiaomimimogames.maniforld.com', repo: 'Lx050/claude-opus-5-5-games', host: 'Cloudflare Pages', status: 'live', stack: ['Three.js', '游戏'] },
    { id: 'cowverse', d: 'play', name: 'COWVERSE 地球牛不牛', tag: 'Nature Designed It First',
      desc: '把一头牛扔进陌生世界，亲手设计它的生存方案。',
      url: 'https://cowverse.maniforld.com', host: 'Vercel', status: 'live', stack: ['模拟', '游戏'] },
    { id: 'naiwa', d: 'play', name: '奶蛙小游戏大全', tag: '62 款奶蛙游戏在线玩',
      desc: '奶蛙农场、奶蛙矿工、奶蛙滑雪、合成大奶蛙、召唤神龙……62 款奶蛙主题小游戏的合集站。',
      url: 'https://naiwa.maniforld.com', host: 'Cloudflare 重定向 → milkyfrog.com', status: 'live', stack: ['小游戏', '合集'] },
    { id: 'bignaiwa', d: 'play', name: '合成大奶娃', tag: '纯前端合成小游戏',
      desc: '拖动瞄准、松手投放，相同的撞在一起合成更大的一只。（基于开源项目改编部署）',
      url: 'https://bignaiwa.maniforld.com', repo: 'Lx050/BigNaiWa', host: 'GitHub Pages', status: 'live', stack: ['物理', '小游戏'] },
    { id: 'longyuan', d: 'play', name: '绚丽陇原', tag: '陇上奇妙游 · H5 内测版',
      desc: '甘肃文旅磁力拼图的云旅游网页：跟着虚拟人物牛牛云游十个甘肃景区。Worker 从 KV 托管静态资源并支持音频 Range 请求。',
      url: 'https://longyuan.maniforld.com', host: 'Cloudflare Worker + KV', status: 'internal', stack: ['H5', 'Workers KV'] },

    // ── 人物与长文 ────────────────────────────────────────
    { id: 'ai-two-years', d: 'writing', name: '与 AI 同行的两年', tag: '一份 session log',
      desc: '十段经历：访问受阻、伦理边界、模仿失败、分工、疲惫与自我模型——工具增强并未取代人的判断。',
      url: 'https://ai-two-years.maniforld.com', repo: 'Lx050/ai-two-years', host: 'GitHub Pages', status: 'live', stack: ['长文'] },
    { id: 'crying-city', d: 'writing', name: '一个爱哭的城市', tag: '南京、巴别兽与三个附近',
      desc: '从陌生、焦虑的雨中到达，走向协作归属，最终是晴天告别和回馈。',
      url: 'https://crying-city.maniforld.com', repo: 'Lx050/crying-city', host: 'GitHub Pages', status: 'live', stack: ['长文'] },
    { id: 'biographies', d: 'writing', name: '凝结核·列传', tag: '人物篇十二传',
      desc: '十二个人物以不同距离和作用参与一个人的身份形成。',
      url: 'https://biographies.maniforld.com', repo: 'Lx050/biographies', host: 'GitHub Pages', status: 'live', stack: ['人物'] },
    { id: 'causal-web', d: 'writing', name: '因果网', tag: '从因到果，中间不只是一条线',
      desc: '七股人物脉络与三次有后果的交汇；一条分支终止，其余关系继续。',
      url: 'https://causal-web.maniforld.com', repo: 'Lx050/causal-web', host: 'GitHub Pages', status: 'live', stack: ['叙事结构'] },
    { id: 'five-versions', d: 'writing', name: '思想者的五个版本', tag: '一个人的预印本档案',
      desc: '五次修订保留同一母题，容许支线、失败与下一稿。',
      url: 'https://five-versions.maniforld.com', repo: 'Lx050/five-versions', host: 'GitHub Pages', status: 'live', stack: ['人物'] },
    { id: 'double-stars', d: 'writing', name: '双星记', tag: '崔兴中观测报告',
      desc: '平等而独立的朋友：互补能力、共同中心与四类说话语域。',
      url: 'https://double-stars.maniforld.com', repo: 'Lx050/double-stars', host: 'GitHub Pages', status: 'live', stack: ['人物'] },
    { id: 'moon-snow', d: 'writing', name: '月色与雪色之外', tag: '王雪二年记',
      desc: '十节关系书写：称呼和语气逐渐改变，私人情感转成可靠协作。',
      url: 'https://moon-snow.maniforld.com', repo: 'Lx050/moon-snow', host: 'GitHub Pages', status: 'live', stack: ['人物'] },
    { id: 'qingyang', d: 'writing', name: '清样之前', tag: '高小倩人物故事',
      desc: '从“弊多利少”到“舍不得走”，高小倩与文编的一年。',
      url: 'https://qingyang-before-proof.maniforld.com', repo: 'Lx050/qingyang-before-proof', host: 'GitHub Pages', status: 'live', stack: ['人物'] },
    { id: 'inside-qingmei', d: 'writing', name: '置身青媒内', tag: '梁博星离职自述',
      desc: '十五节交接性文章：材料、分工、审核、归档与相互补位——不可见的协调劳动才是连接。',
      url: 'https://inside-qingmei.maniforld.com', repo: 'Lx050/inside-qingmei', host: 'GitHub Pages', status: 'live', stack: ['长文'] },
    { id: 'butterfly', d: 'writing', name: '未上色的蝴蝶', tag: '周杭一百天',
      desc: '同时保留接收者读到的可能，与制作者承认的时间和能力限制。',
      url: 'https://uncolored-butterfly.maniforld.com', repo: 'Lx050/uncolored-butterfly', host: 'GitHub Pages', status: 'live', stack: ['人物'] },

    // ── 自托管与基础设施 ──────────────────────────────────
    { id: 'tunnel', d: 'infra', name: 'Cloudflare Tunnel 集群', tag: '十余个子域名的统一入口',
      desc: '画韵新生、标书、专利、排版、Reme 等服务经两条 Cloudflare Tunnel 从自有机器发布，泛域名兜底。',
      host: 'Cloudflare Tunnel', status: 'code', stack: ['Tunnel', 'DNS'] },
    { id: 'api', d: 'infra', name: 'API 网关', tag: 'New API',
      desc: '统一协议的模型网关，兼容两类端点，为站内 AI 功能供给模型。',
      url: 'https://api.maniforld.com', host: 'Cloudflare Tunnel', status: 'live', stack: ['网关'] },
    { id: 'selfhost', d: 'infra', name: '自托管服务', tag: 'WeWe RSS · Vaultwarden',
      desc: '公众号 RSS 订阅与密码库，均为个人自用、仅登录入口公开。',
      host: 'Cloudflare Tunnel', status: 'login', stack: ['RSS', '密码库'] },
    { id: 'workers', d: 'infra', name: 'Workers 工具箱', tag: '10 个 Cloudflare Workers',
      desc: '文件流式入口、部署中继、WebSocket 中继、Access 鉴权评估、KV 静态托管、微信 API 代理——每个作品背后的小零件。',
      host: 'Cloudflare Worker', status: 'code', stack: ['Workers', 'KV', 'R2', 'Access'] }
  ];

  const SHOTS = ['ai-two-years', 'aimap', 'biaoshu', 'bignaiwa', 'biographies', 'butterfly', 'causal-web', 'cowverse', 'crying-city', 'double-stars', 'editor', 'five-versions', 'games3d', 'huayun', 'inside-qingmei', 'lianzhengrong', 'longyuan', 'moon-snow', 'mosheng', 'moxi', 'naiwa', 'nuanling', 'patent', 'pd', 'qingyang', 'reme', 'rubbing', 'smarthub', 'stele', 'xika', 'zhiyou'];
  W.forEach((w, i) => { w.i = i; w.district = DISTRICTS.find(x => x.id === w.d); if (SHOTS.includes(w.id)) w.shot = 'assets/portfolio/shots/' + w.id; });
  window.PORTFOLIO = { districts: DISTRICTS, works: W, updated: '2026-12-03' };
})();
