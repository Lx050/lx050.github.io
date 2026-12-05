/* 旧庭院's places: title, one-line description, address, and their spot in the flat courtyard (zone, x, z).
   One list for the island: island-main.js builds the directory, labels and reading room from it, and
   exploration-geography.js takes each building's title and address from it. The portfolio's catalogue is
   data/works.json; tools/run-checks.cjs checks that every address here is listed there or marked island-only. */
(function(global){'use strict';
const LINKS = [
  {zone:0,title:'墨息',desc:'数字毛笔书写，让落笔重新有温度。',url:'https://moxi.maniforld.com',x:-20,z:-19},
  {zone:0,title:'画韵新生',desc:'以 AI 修复古画，续写纸上的岁月。',url:'https://huayun.maniforld.com',x:-14,z:-19},
  {zone:0,title:'画韵新生·旧址',desc:'旧时的入口，留住最初的一笔。',url:'https://hyxs.art',x:-8,z:-19},
  {zone:0,title:'墨生',desc:'AI 古画修复，让旧墨再生。',url:'https://mosheng.maniforld.com',x:-20,z:-13},
  {zone:0,title:'暖聆',desc:'家人守护台，让牵挂有处安放。',url:'https://nuanling.maniforld.com',x:-14,z:-13},
  {zone:0,title:'暖聆App',desc:'把家人的守护，轻轻放进口袋。',url:'https://nuanling.maniforld.com/app/',x:-8,z:-13},
  {zone:0,title:'排版助手',desc:'整理文字的秩序，让表达更清晰。',url:'https://editor.maniforld.com',x:-20,z:-7},
  {zone:0,title:'金陵专利局',desc:'金陵专利局的线上入口。',url:'https://patent.maniforld.com',x:-12,z:-7},
  {zone:1,title:'RSS',desc:'用订阅，留住值得慢慢读的声音。',url:'https://rss.maniforld.com',x:-19,z:6},
  {zone:1,title:'Vaultwarden',desc:'一座安静的密码库，收好数字钥匙。',url:'https://vault.maniforld.com',x:-12,z:6},
  {zone:1,title:'API',desc:'LLM 网关，连接想法与智能。',url:'https://api.maniforld.com',x:-19,z:13},
  {zone:1,title:'标书',desc:'智能标书，让繁复工作更有条理。',url:'https://biaoshu.maniforld.com',x:-12,z:13},
  {zone:1,title:'Reme',desc:'家中守护，为日常多留一分安心。',url:'https://reme.maniforld.com',x:-15.5,z:20},
  {zone:2,title:'AI两年',desc:'关于 AI 两年的一份记录。',url:'https://ai-two-years.maniforld.com',x:7,z:-21},
  {zone:2,title:'凝结核列传',desc:'翻开《凝结核列传》。',url:'https://biographies.maniforld.com',x:13,z:-21},
  {zone:2,title:'从因到果',desc:'沿着线索，走进《从因到果》。',url:'https://causal-web.maniforld.com',x:19,z:-21},
  {zone:2,title:'哭泣的城市',desc:'在《哭泣的城市》里停留片刻。',url:'https://crying-city.maniforld.com',x:7,z:-15},
  {zone:2,title:'双星记',desc:'翻开故事，走近《双星记》。',url:'https://double-stars.maniforld.com',x:13,z:-15},
  {zone:2,title:'思想者的五个版本',desc:'走进《思想者的五个版本》。',url:'https://five-versions.maniforld.com',x:19,z:-15},
  {zone:2,title:'置身青媒内',desc:'从内部望见青媒的日常。',url:'https://inside-qingmei.maniforld.com',x:7,z:-9},
  {zone:2,title:'月雪',desc:'翻开《月雪》，留一点安静。',url:'https://moon-snow.maniforld.com',x:13,z:-9},
  {zone:2,title:'清样之前',desc:'在成为定稿之前，再读一遍。',url:'https://qingyang-before-proof.maniforld.com',x:19,z:-9},
  {zone:2,title:'拓片',desc:'走近《拓片》，触碰文字的纹理。',url:'https://rubbing.maniforld.com',x:7,z:-3},
  {zone:2,title:'未上色的蝴蝶',desc:'为尚未上色的故事，留一点想象。',url:'https://uncolored-butterfly.maniforld.com',x:14,z:-3},
  {zone:3,title:'MindCareAI',desc:'心理健康平台，给心事一个落脚处。',url:'https://k.playe.top',x:10,z:12},
  {zone:3,title:'GitHub',desc:'Maniforld · 代码与想法生长的地方。',url:'https://github.com/Lx050',x:19,z:12},
  {zone:0,title:'AI-MAP',desc:'把撸串通道的路程，收成一张还能出发的图。',url:'https://aimap.maniforld.com',x:-48,z:-83.1},
  {zone:0,title:'我嘞个豆',desc:'拼豆图纸的工作台，一颗颗豆子自己亮起来。',url:'https://pd.maniforld.com',x:-81.4,z:-50.9},
  {zone:0,title:'席卡',desc:'给席间的每个名字，写一张刚刚好的卡片。',url:'https://xika.maniforld.com',x:-95.9,z:3.4},
  {zone:1,title:'链证融',desc:'企业经营与协同，让同一条链上的人彼此看见。',url:'https://lianzhengrong.maniforld.com',x:-115,z:56.1},
  {zone:1,title:'智能枢纽',desc:'让来往的服务，在同一座枢纽里停靠。',url:'https://smarthub.maniforld.com',x:-67.8,z:108.6},
  {zone:2,title:'合成大奶娃',desc:'翻开《合成大奶娃》，留一点被说出来的声音。',url:'https://bignaiwa.maniforld.com',x:103.6,z:75.2}
];
/* Works in data/works.json that have no building here: listed in the directory with their address only. */
const LISTED = [
  {title:'智游文境',desc:'基于文化遗产的 AI 游戏工坊',url:'https://zhiyou.maniforld.com'},
  {title:'无名碑',desc:'《山河有迹》',url:'https://stele.maniforld.com'},
  {title:'标书 Skills 分发站',desc:'Cloudflare Access + Worker',url:'https://skills.maniforld.com'},
  {title:'3D 游戏合集',desc:'Three.js 网页游戏',url:'https://xiaomimimogames.maniforld.com'},
  {title:'COWVERSE 地球牛不牛',desc:'Nature Designed It First',url:'https://cowverse.maniforld.com'},
  {title:'奶蛙小游戏大全',desc:'62 款奶蛙游戏在线玩',url:'https://naiwa.maniforld.com'},
  {title:'绚丽陇原',desc:'陇上奇妙游 · H5 内测版',url:'https://longyuan.maniforld.com'},
  {title:'月色与雪色之外（小说）',desc:'半纪实小说 · 五部三十二章',url:'https://moon-snow.maniforld.com/book/'}
];
global.CourtyardLinks=LINKS;global.CourtyardListed=LISTED;if(typeof module!=='undefined'&&module.exports){module.exports=LINKS;module.exports.LISTED=LISTED;}
})(typeof window!=='undefined'?window:globalThis);
