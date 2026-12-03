#!/usr/bin/env python3
"""Build in-site essays from content/essays/*.md.

Each source file starts with a small front matter block (key: value lines between ---),
followed by the text: blank-line separated paragraphs, '## ' headings and '> ' quotes.

Writes:
    writing/<id>/index.html   one page per essay
    data/essays.json          index used by writing/index.html (titles, dates, summaries)

Usage:
    python3 tools/build-essays.py
Run tools/portfolio-font-subset.py afterwards so new title characters are covered.
"""
import html
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'content/essays'
GROUPS = {'career': '志向', 'photo': '札记', 'event': '活动', 'early': '早期随笔'}
FIELDS = ('id', 'title', 'written', 'group', 'summary')

FAVICON = ("data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22>"
           "<rect width=%22100%22 height=%22100%22 rx=%2220%22 fill=%22%230c0e10%22/>"
           "<circle cx=%2250%22 cy=%2250%22 r=%2226%22 fill=%22%23c0563e%22/>"
           "<circle cx=%2258%22 cy=%2242%22 r=%227%22 fill=%22%23e8e2d5%22 opacity=%220.55%22/></svg>")


def parse(path):
    text = path.read_text(encoding='utf-8')
    m = re.match(r'---\n(.*?)\n---\n(.*)', text, re.S)
    if not m:
        raise SystemExit(f'{path}: missing front matter')
    meta = {}
    for line in m.group(1).splitlines():
        k, _, v = line.partition(':')
        meta[k.strip()] = v.strip()
    missing = [f for f in FIELDS if not meta.get(f)]
    if missing:
        raise SystemExit(f'{path}: missing {", ".join(missing)}')
    if meta['id'] != path.stem:
        raise SystemExit(f'{path}: id must match the file name')
    if meta['group'] not in GROUPS:
        raise SystemExit(f'{path}: group must be one of {", ".join(GROUPS)}')
    if not re.fullmatch(r'\d{4}-\d{2}', meta['written']):
        raise SystemExit(f'{path}: written must be YYYY-MM')
    return meta, m.group(2).strip()


def render(body):
    out = []
    for block in re.split(r'\n\s*\n', body):
        block = block.strip()
        if not block:
            continue
        if block.startswith('## '):
            out.append(f'<h2>{html.escape(block[3:].strip())}</h2>')
        elif block.startswith('>'):
            inner = ' '.join(l.lstrip('> ').strip() for l in block.splitlines())
            out.append(f'<blockquote>{html.escape(inner)}</blockquote>')
        else:
            out.append(f'<p>{html.escape(" ".join(l.strip() for l in block.splitlines()))}</p>')
    return '\n'.join(out)


def ym(s):
    y, m = s.split('-')
    return f'{y} 年 {int(m)} 月'


def page(meta, body, prev, nxt):
    e = html.escape
    url = f'https://maniforld.com/writing/{meta["id"]}/'
    sub = f'<p class="subtitle">——{e(meta["subtitle"])}</p>' if meta.get('subtitle') else ''
    nav = []
    if prev:
        nav.append(f'<a class="prev" href="../{prev["id"]}/"><small>上一篇</small>{e(prev["title"])}</a>')
    if nxt:
        nav.append(f'<a class="next" href="../{nxt["id"]}/"><small>下一篇</small>{e(nxt["title"])}</a>')
    return f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0f1012">
<link rel="icon" href="{FAVICON}">
<title>{e(meta["title"])} · 梁博星</title>
<meta name="description" content="{e(meta["summary"])}">
<link rel="canonical" href="{url}">
<meta property="og:site_name" content="Lx050">
<meta property="og:title" content="{e(meta["title"])}">
<meta property="og:description" content="{e(meta["summary"])}">
<meta property="og:url" content="{url}">
<meta property="og:type" content="article">
<meta property="og:locale" content="zh_CN">
<link rel="preload" href="../../assets/portfolio/fonts/lx-serif-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../../assets/portfolio/portfolio.css">
<link rel="stylesheet" href="../../assets/portfolio/site.css">
</head>
<body>
<!-- 由 tools/build-essays.py 从 content/essays/{meta["id"]}.md 生成，请改源文件 -->
<header class="top">
  <div class="wrap">
    <a class="brand" href="../../"><span class="seal">墨</span>Lx050</a>
    <nav aria-label="站点导航">
      <a href="../../works/">作品集</a>
      <a href="../" aria-current="page">文章</a>
      <a href="../../journey/">履历</a>
      <a class="go" href="../../world.html">入灯港</a>
    </nav>
  </div>
</header>

<main class="wrap">
  <article class="essay">
    <header>
      <p class="kicker"><a href="../">文章</a> · {e(GROUPS[meta["group"]])}</p>
      <h1>{e(meta["title"])}</h1>
      {sub}
      <p class="meta">梁博星 · <time datetime="{meta["written"]}">{ym(meta["written"])}</time></p>
    </header>
    <div class="essay-body">
{render(body)}
    </div>
    <footer>
      {f'<p class="note">{e(meta["note"])}</p>' if meta.get("note") else ''}
      <nav class="pager" aria-label="翻页">{"".join(nav)}</nav>
    </footer>
  </article>
</main>

<footer class="foot">
  <div class="wrap">
    <div><p>© 梁博星。转载请注明出处。</p></div>
    <div>
      <p><a href="../../">首页</a> · <a href="../">全部文章</a> · <a href="../../journey/">履历</a></p>
      <div class="sign"><span class="seal sm">墨</span><span>© Lx050</span></div>
    </div>
  </div>
</footer>
</body>
</html>
'''


def main():
    items = [parse(p) for p in sorted(SRC.glob('*.md'))]
    order = list(GROUPS)
    items.sort(key=lambda it: (order.index(it[0]['group']), [-int(x) for x in it[0]['written'].split('-')]))
    metas = [m for m, _ in items]
    for i, (meta, body) in enumerate(items):
        out = ROOT / 'writing' / meta['id'] / 'index.html'
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(page(meta, body, metas[i - 1] if i else None, metas[i + 1] if i + 1 < len(metas) else None), encoding='utf-8')
    index = {
        'note': 'Generated by tools/build-essays.py from content/essays/*.md. Edit the sources, not this file.',
        'groups': [{'id': g, 'name': GROUPS[g]} for g in order],
        'essays': [{k: m[k] for k in ('id', 'title', 'subtitle', 'written', 'group', 'summary', 'works') if m.get(k)} for m in metas],
    }
    (ROOT / 'data/essays.json').write_text(json.dumps(index, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{len(metas)} essays → writing/*/index.html, data/essays.json')


if __name__ == '__main__':
    main()
