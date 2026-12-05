#!/usr/bin/env node
// Share-card images (1200×630 JPEG) for link previews: og:image / twitter:image.
//
// One card per essay, in its cover scene with its title and ink drawing, plus cards
// for the home page, works, writing, journey and photos. Rendered with the site's own
// fonts and colours in headless Chromium (Playwright), from the repository files.
//
//     node tools/share-cards.js            # writes assets/share/*.jpg
//     node tools/share-cards.js --only home,works
//
// Run it after adding an essay or changing titles, then tools/stamp-assets.py so the
// og:image links carry the new version (tools/build-essays.py runs that already).
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets/share');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const json = f => JSON.parse(read(f));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const GROUPS = { career: '志向', photo: '札记', event: '活动', early: '早期随笔' };
const ym = d => { const [y, m] = d.split('-'); return m ? `${y}.${m}` : y; };

function frontMatter(id) {
  const m = read(`content/essays/${id}.md`).match(/^---\n([\s\S]*?)\n---/);
  const meta = {};
  for (const line of m[1].split('\n')) { const i = line.indexOf(':'); if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
  return meta;
}

const BASE = `
@font-face { font-family: "Lx Serif"; font-weight: 400; src: url("/assets/portfolio/fonts/lx-serif-400.woff2") format("woff2"); }
@font-face { font-family: "Lx Serif"; font-weight: 600; src: url("/assets/portfolio/fonts/lx-serif-600.woff2") format("woff2"); }
* { box-sizing: border-box; margin: 0; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { position: relative; font-family: "Lx Serif", serif; -webkit-font-smoothing: antialiased; }
.kicker { position: absolute; left: 84px; top: 64px; font: 400 17px/1 "Lx Serif", serif; letter-spacing: .28em; opacity: .75; }
.sign { position: absolute; left: 84px; bottom: 58px; display: flex; align-items: center; gap: 14px; font: 400 19px/1 "Lx Serif", serif; letter-spacing: .12em; }
.seal { display: inline-grid; place-items: center; width: 36px; height: 36px; background: var(--seal, #b4432e); color: #f6ebe0; font: 600 19px/1 "Lx Serif", serif; border-radius: 3px; }
h1 { font-weight: 600; letter-spacing: .04em; line-height: 1.12; }
`;

// 文章卡：封面底色 + 标题（强调字着色）+ 一句导语 + 墨画
function essayCard(e) {
  const m = frontMatter(e.id);
  const acc = new Set((m.accent || '').split(',').filter(Boolean).map(Number));
  const title = [...e.title].map((c, i) => acc.has(i) ? `<span class="acc">${esc(c)}</span>` : esc(c)).join('');
  const [artName, place = 'right'] = (m.art || '').split(/\s+/);
  const art = artName ? read(`content/essays/art/${artName}.svg`) : '';
  return `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="/assets/essay/essay.css"><style>${BASE}
body { background: var(--bg); color: var(--ink); }
.art { position: absolute; right: 50px; top: 50%; transform: translateY(-50%); width: 470px; }
.art.top { right: 0; top: 0; transform: none; width: 640px; opacity: .55; }
.art.full { inset: 0; width: auto; transform: none; opacity: .45; }
.art svg { display: block; width: 100%; height: auto; max-height: 500px; }
.art.full svg { width: 100%; height: 100%; max-height: none; }
.text { position: absolute; left: 84px; top: 50%; transform: translateY(-54%); width: 560px; }
.text.wide { width: 760px; }
h1 { font-size: 104px; }
h1 .acc { color: var(--accent); }
.lead { margin-top: 26px; font: 400 25px/1.6 "Lx Serif", serif; color: var(--ink-2); max-width: 30em; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.seal { background: var(--accent); }
</style></head><body data-scene="${esc(m.theme || 'paper')}">
${art ? `<div class="art ${place}">${art}</div>` : ''}
<p class="kicker">文章 · ${GROUPS[e.group] || ''} · ${ym(e.written)}</p>
<div class="text${place === 'right' && art ? '' : ' wide'}"><h1 class="fit">${title}</h1><p class="lead">${esc(m.lead || e.summary)}</p></div>
<p class="sign"><span class="seal">墨</span>梁博星 · maniforld.com</p>
</body></html>`;
}

// 站点页的卡：深色底，左边大字，右边一块内容
const PAGE = `
body { background: #0f1012; color: #ece4d4; --seal: #b4432e; }
.text { position: absolute; left: 84px; top: 50%; transform: translateY(-54%); width: 520px; }
h1 { font-size: 112px; }
.sub { margin-top: 22px; font: 400 24px/1.65 "Lx Serif", serif; color: #b9b1a1; }
.num { margin-top: 30px; font: 400 20px/1 "Lx Serif", serif; letter-spacing: .1em; color: #b9b1a1; }
.num b { font-size: 44px; color: #ece4d4; font-weight: 400; margin-right: 6px; }
.side { position: absolute; right: 70px; top: 70px; bottom: 70px; width: 520px; }
.shot { position: absolute; width: 330px; aspect-ratio: 16/10; object-fit: cover; object-position: top; border: 1px solid rgba(236,228,212,.2); box-shadow: 0 20px 40px -16px #000; filter: grayscale(.55) contrast(1.05); }
`;

function siteCard(kicker, title, sub, num, side, extra = '') {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${BASE}${PAGE}${extra}</style></head><body>
<p class="kicker">${kicker}</p>
<div class="text"><h1 class="fit">${title}</h1><p class="sub">${sub}</p>${num ? `<p class="num">${num}</p>` : ''}</div>
<div class="side">${side}</div>
<p class="sign"><span class="seal">墨</span>梁博星 · maniforld.com</p>
</body></html>`;
}

const shots = (ids, pos) => ids.map((id, i) => `<img class="shot" src="/assets/portfolio/shots/${id}.webp" style="${pos[i]}">`).join('');

function cards() {
  const essays = json('data/essays.json').essays;
  const works = json('data/works.json');
  const cv = json('data/cv.json');
  const photos = json('data/photos.json');
  const n = t => cv.records.filter(r => r.type === t).length;
  const list = [];
  for (const e of essays) list.push([`essay-${e.id}`, essayCard(e)]);

  list.push(['home', siteCard('MANIFORLD', '梁博星', '修古画，造工具，<br>也写下身边的人。', '作品集 · 文章 · 轨迹 · 照片 · 灯港',
    shots(['huayun', 'rubbing', 'mosheng'], ['right:170px;top:0;transform:rotate(-3deg)', 'right:0;top:150px;transform:rotate(2.5deg)', 'right:120px;top:300px;transform:rotate(-1.5deg)']),
    '.num { font-size: 19px; letter-spacing: .22em; }')]);

  const dirs = new Set(works.works.map(w => w.district).filter(Boolean)).size || (works.districts || []).length;
  list.push(['works', siteCard('作品集 · WORKS', '作品集', '修复古画、拓片与书法；<br>替人处理标书、专利和排版的工具。', `<b>${works.works.length}</b>件作品 · ${dirs} 个方向`,
    shots(['huayun', 'rubbing', 'mosheng', 'zhiyou'], ['left:0;top:0', 'right:0;top:40px', 'left:20px;top:250px', 'right:10px;top:290px']))]);

  const latest = essays.slice().sort((a, b) => b.written.localeCompare(a.written)).slice(0, 6);
  list.push(['writing', siteCard('文章 · WRITING', '文章', '早年的随笔，写给自己的志向，<br>比赛之后的回看，身边的人和城。', `<b>${essays.length}</b>篇`,
    `<ol class="toc">${latest.map(e => `<li><span>${esc(e.title)}</span><i>${ym(e.written)}</i></li>`).join('')}</ol>`,
    `.toc { list-style: none; padding: 0; margin-top: 30px; border-top: 1px solid rgba(236,228,212,.22); }
     .toc li { display: flex; justify-content: space-between; gap: 20px; padding: 17px 0; border-bottom: 1px solid rgba(236,228,212,.12); font: 400 23px/1.3 "Lx Serif", serif; }
     .toc span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .toc i { font: 400 16px/1.9 "Lx Serif", serif; font-style: normal; color: #807a6e; letter-spacing: .1em; }`)]);

  list.push(['journey', siteCard('轨迹 · JOURNEY', '轨迹', '读书、做项目、参赛、组织活动，<br>按时间一路排开。', '',
    `<div class="stats"><p><b>${n('education')}</b>段学业</p><p><b>${n('experience')}</b>段经历</p><p><b>${n('award')}</b>项获奖</p></div>`,
    `.stats { position: absolute; inset: 40px 0 40px 60px; border-left: 1px solid rgba(236,228,212,.22); display: grid; align-content: center; gap: 34px; padding-left: 56px; }
     .stats p { position: relative; font: 400 24px/1 "Lx Serif", serif; letter-spacing: .14em; color: #b9b1a1; }
     .stats p::before { content: ""; position: absolute; left: -63px; top: 30px; width: 13px; height: 13px; border-radius: 50%; background: #b4432e; }
     .stats b { font: 400 72px/1 "Lx Serif", serif; color: #ece4d4; margin-right: 14px; letter-spacing: 0; }`)]);

  const pick = ['478504-02', '408040-01', '053376-03', '441424-02', '734152-02'].filter(id => photos.photos.some(p => p.id === id));
  const frames = ['left:10px;top:20px;--r:-5deg', 'left:250px;top:0;--r:4deg', 'left:60px;top:250px;--r:3deg', 'left:290px;top:230px;--r:-4deg', 'left:170px;top:120px;--r:-1deg'];
  list.push(['photos', siteCard('照片 · PHOTOS', '路过的光', '城墙下的人，武当和骊山，四季的校园，<br>一盏灯笼，两场黑客松，一次上海路演。', `<b>${photos.photos.length}</b>张照片 · ${photos.sets.length} 组`,
    pick.map((id, i) => `<figure class="print" style="${frames[i]}"><img src="/assets/photos/${id}-s.webp"></figure>`).join(''),
    `.print { position: absolute; width: 250px; padding: 9px 9px 34px; background: #f7f2e7; transform: rotate(var(--r)); box-shadow: 0 18px 36px -14px #000; }
     .print img { display: block; width: 100%; aspect-ratio: 4/3; object-fit: cover; }
     .sub { font-size: 22px; }`)]);
  return list;
}

// 标题自适应：缩小字号，直到不超过两行、不溢出
const FIT = () => {
  for (const h of document.querySelectorAll('.fit')) {
    let size = parseFloat(getComputedStyle(h).fontSize);
    while (size > 40 && (h.scrollWidth > h.clientWidth + 1 || h.getBoundingClientRect().height > size * 1.12 * 2 + 2)) {
      size -= 2; h.style.fontSize = size + 'px';
    }
  }
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const list = cards();
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  let current = '';
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'card.test') return r.fulfill({ status: 204, body: '' });
    if (u.pathname === '/__card') return r.fulfill({ status: 200, contentType: 'text/html', body: current });
    const f = path.join(ROOT, decodeURIComponent(u.pathname));
    return fs.existsSync(f) ? r.fulfill({ status: 200, body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: '' });
  });
  const page = await ctx.newPage();
  // --only home,works renders just those cards; the rest stay byte-identical
  const oi = process.argv.indexOf('--only'), only = oi > 0 ? new Set(process.argv[oi + 1].split(',')) : null;
  for (const [name, html] of list) {
    if (only && !only.has(name)) continue;
    current = html;
    await page.goto('http://card.test/__card', { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(FIT);
    await page.screenshot({ path: path.join(OUT, `${name}.jpg`), type: 'jpeg', quality: 86 });
  }
  await browser.close();
  console.log(`${list.length} share cards → assets/share/`);
})();
