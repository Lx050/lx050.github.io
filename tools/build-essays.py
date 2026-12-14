#!/usr/bin/env python3
"""Build in-site essays from content/essays/*.md.

Each source file starts with a small front matter block (key: value lines between ---),
followed by the text: blank-line separated paragraphs, '## ' headings and '> ' quotes.

An essay with `theme:` in its front matter gets the full layout (assets/essay/): a cover
with a title and ink art, then one scene per '## ' chapter. Photos are paired with
the paragraphs that follow them; essays keep a continuous reading column. Extra front matter for it:
    theme   cover scene (paper, plum, blush, mist, night, ink, dusk, moss, temple, lights, stone, summer, snow)
    kicker  small caps line above the title          range  text at the top right
    lead    one big sentence under the title
    art     <name> [right|top|full]: content/essays/art/<name>.svg and where it sits on the cover
    accent  title character positions in red, e.g. 1 or 0,2
Inside a chapter:
    @scene night / @hint 问道 / @date 2025.03     lines right after the '## ' heading
    {lead} text   a larger opening line             {coda} text   a closing line
    ::: quote 标签   lines (*word* in red; a last line starting with — is the source) :::
    ::: big 标签     one glyph, then an optional caption :::
    ::: list 标签    one item per line :::
    ::: time 标签    a big figure (^-35^ for a superscript), then a line or two :::
    ::: art name 标签                                (an SVG from content/essays/art/) :::

Writes:
    writing/<id>/index.html     one page per essay
    data/essays.json            index used by writing/index.html (titles, dates, summaries)
    assets/essay/display.txt    display-type text, read by the font subset tool

Usage:
    python3 tools/build-essays.py
Run tools/portfolio-font-subset.py afterwards so new title characters are covered.
The script ends by running tools/stamp-assets.py, which versions CSS/JS links in every page.
"""
import html
import json
import pathlib
import re
import runpy

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'content/essays'
GROUPS = {'career': '志向', 'photo': '札记', 'event': '活动', 'early': '早期随笔'}
FIELDS = ('id', 'title', 'written', 'group', 'summary')
SCENES = ('paper', 'plum', 'blush', 'mist', 'night', 'ink', 'dusk', 'moss', 'temple', 'lights', 'stone', 'summer', 'snow')
PLACES = ('right', 'top', 'full')
ART = SRC / 'art'
UI_TEXT = '从第一章读起目录章只读文字梁博星记全部文章作品集轨迹照片看这篇的张上一篇下一篇首页返回文章'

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
    if meta.get('theme') and meta['theme'] not in SCENES:
        raise SystemExit(f'{path}: theme must be one of {", ".join(SCENES)}')
    if meta.get('art'):
        name, _, place = meta['art'].partition(' ')
        if not (ART / f'{name}.svg').exists():
            raise SystemExit(f'{path}: no content/essays/art/{name}.svg (run tools/essay-art.py)')
        if (place or 'right') not in PLACES:
            raise SystemExit(f'{path}: art placement must be one of {", ".join(PLACES)}')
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


def chapters(path, body):
    """Split a themed essay into chapters: {title, scene, hint, date, blocks, asides}."""
    out, ch, para, aside = [], None, [], None

    def flush():
        if para:
            ch['blocks'].append(' '.join(para) if not para[0].startswith('>') else '> ' + ' '.join(l.lstrip('> ').strip() for l in para))
            para.clear()

    for line in body.splitlines():
        t = line.strip()
        if aside is not None:
            if t == ':::':
                if aside['kind'] == 'photo':
                    for pid in aside['lines']:
                        if pid not in PHOTOS:
                            raise SystemExit(f'{path}: no photo {pid} in data/photos.json')
                ch['asides'].append(aside)
                aside = None
            elif t:
                aside['lines'].append(t)
            continue
        if t.startswith('## '):
            if ch:
                flush()
            ch = {'title': t[3:].strip(), 'scene': None, 'hint': '', 'date': '', 'blocks': [], 'asides': []}
            out.append(ch)
            continue
        if ch is None:
            if t:
                raise SystemExit(f'{path}: a themed essay starts with a "## " chapter')
            continue
        if t.startswith('::: '):
            flush()
            kind, _, rest = t[4:].partition(' ')
            if kind not in ('quote', 'big', 'list', 'time', 'art', 'photo'):
                raise SystemExit(f'{path}: unknown panel "{kind}"')
            aside = {'kind': kind, 'label': rest.strip(), 'lines': [], 'at': len(ch['blocks'])}
            if kind == 'art':
                name, _, label = rest.strip().partition(' ')
                if not (ART / f'{name}.svg').exists():
                    raise SystemExit(f'{path}: no content/essays/art/{name}.svg')
                aside.update(name=name, label=label.strip())
            continue
        m = re.match(r'@(scene|hint|date)\s+(.+)', t)
        if m and not ch['blocks'] and not para:
            ch[m.group(1)] = m.group(2).strip()
            if m.group(1) == 'scene' and ch['scene'] not in SCENES:
                raise SystemExit(f'{path}: scene must be one of {", ".join(SCENES)}')
            continue
        if t:
            para.append(t)
        else:
            flush()
    if aside is not None:
        raise SystemExit(f'{path}: a ::: panel is not closed')
    if ch:
        flush()
    if not out:
        raise SystemExit(f'{path}: a themed essay needs at least one "## " chapter')
    return out


def inline(text):
    return re.sub(r'\*(.+?)\*', r'<em>\1</em>', html.escape(text))


def panel(a):
    e = html.escape
    label = f'<span class="label">{e(a["label"])}</span>' if a['label'] else ''
    lines = a['lines']
    if a['kind'] == 'quote':
        by = lines[-1] if lines and lines[-1].startswith('—') else ''
        body = lines[:-1] if by else lines
        by = f'<span class="by">{e(by)}</span>' if by else ''
        return f'<figure class="panel panel-quote reveal">{label}<p class="q">{"<br>".join(inline(l) for l in body)}</p>{by}</figure>'
    if a['kind'] == 'big':
        by = f'<span class="by">{e(lines[1])}</span>' if len(lines) > 1 else ''
        return f'<figure class="panel panel-big reveal" aria-label="{e(lines[0])}">{label}<span class="g">{e(lines[0])}</span>{by}</figure>'
    if a['kind'] == 'list':
        items = ''.join(f'<li data-n="{i:02d}"><span>{inline(l)}</span></li>' for i, l in enumerate(lines, 1))
        return f'<figure class="panel panel-list reveal">{label}<ol>{items}</ol></figure>'
    if a['kind'] == 'time':
        q = '<br>'.join(inline(l) for l in lines[1:])
        return f'<figure class="panel panel-time reveal">{label}<span class="t">{re.sub(r"\^(.+?)\^", r"<sup>\1</sup>", e(lines[0]))}</span><span class="q">{q}</span></figure>'
    if a['kind'] == 'photo':
        imgs = []
        captions = []
        for pid in a['lines']:
            ph = PHOTOS[pid]
            captions.append(e(ph['caption']))
            shape = 'p' if ph['h'] > ph['w'] * 1.1 else 'l'
            imgs.append(f'<img class="{shape}" src="../../assets/photos/{pid}-s.webp" srcset="../../assets/photos/{pid}-s.webp 420w, ../../assets/photos/{pid}.webp 720w" sizes="(max-width: 820px) 90vw, (max-width: 1440px) 41vw, 600px" width="{ph["w"]}" height="{ph["h"]}" loading="lazy" decoding="async" alt="{e(ph["caption"])}">')
        # Use existing photo descriptions only. Preserve the original caption
        # verbatim when it already carries a timestamp from the author.
        desc = e(a['label']) or ' · '.join(captions)
        by = f'<figcaption class="by">{desc}</figcaption>' if desc else ''
        return f'<figure class="panel panel-photo reveal"><div class="ph">{"".join(imgs)}</div>{by}</figure>'
    art = ink_art(a['name'], a.get('prefix', 'margin'))
    by = f'<span class="by">{e(a["label"])}</span>' if a['label'] else ''
    return f'<figure class="panel panel-art reveal" aria-hidden="true">{art}{by}</figure>'


def prose(block):
    if block.startswith('> '):
        return f'<p class="verse">{inline(block[2:])}</p>'
    for tag, cls in (('{lead} ', 'lead-line'), ('{coda} ', 'coda')):
        if block.startswith(tag):
            return f'<p class="{cls}">{inline(block[len(tag):])}</p>'
    return f'<p>{inline(block)}</p>'


def display_text(meta, chs):
    """Text set in the display serif: it must be in the font subset."""
    parts = [meta['title'], meta.get('kicker', ''), meta.get('range', ''), meta.get('lead', ''), meta.get('subtitle', ''), GROUPS[meta['group']]]
    for c in chs:
        parts += [c['title'], c['hint'], c['date']]
        parts += [b for b in c['blocks'] if b.startswith(('{lead} ', '{coda} '))]
        for a in c['asides']:
            parts += [a['label'], *a['lines']]
    return ''.join(parts)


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
<title>{e(meta["title"])} · maniforld</title>
<meta name="description" content="{e(meta["summary"])}">
<link rel="canonical" href="{url}">
<meta property="og:site_name" content="maniforld">
<meta property="og:title" content="{e(meta["title"])}">
<meta property="og:description" content="{e(meta["summary"])}">
<meta property="og:url" content="{url}">
<meta property="og:type" content="article">
<meta property="og:locale" content="zh_CN">
{share_tags(meta["title"], meta["summary"], f"essay-{meta['id']}", meta["title"] + " · maniforld")}
<link rel="preload" href="../../assets/portfolio/fonts/lx-serif-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../../assets/portfolio/portfolio.css">
<link rel="stylesheet" href="../../assets/portfolio/site.css">
</head>
<body>
<!-- 由 tools/build-essays.py 从 content/essays/{meta["id"]}.md 生成，请改源文件 -->
<header class="top">
  <div class="wrap">
    <a class="brand" href="../../"><span class="seal">墨</span>maniforld</a>
    <nav aria-label="站点导航">
      <a href="../../works/">作品集</a>
      <a href="../" aria-current="page">文章</a>
      <a href="../../journey/">轨迹</a>
      <a href="../../photos/">照片</a>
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
      <p><a href="../../">首页</a> · <a href="../">全部文章</a> · <a href="../../journey/">轨迹</a></p>
      <div class="sign"><span class="seal sm">墨</span><span>© maniforld</span></div>
    </div>
  </div>
</footer>
</body>
</html>
'''


def share_tags(title, desc, card, alt):
    """Link-preview tags: Open Graph, Twitter and itemprop (QQ), all pointing at assets/share/<card>.jpg."""
    e = html.escape
    img = f'https://maniforld.com/assets/share/{card}.jpg'
    return '\n'.join([
        f'<meta property="og:image" content="{img}">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        f'<meta property="og:image:alt" content="{e(alt)}">',
        '<meta name="twitter:card" content="summary_large_image">',
        f'<meta name="twitter:title" content="{e(title)}">',
        f'<meta name="twitter:description" content="{e(desc)}">',
        f'<meta name="twitter:image" content="{img}">',
        f'<meta itemprop="name" content="{e(title)}">',
        f'<meta itemprop="description" content="{e(desc)}">',
        f'<meta itemprop="image" content="{img}">',
    ])


def head(meta, extra_css):
    e = html.escape
    url = f'https://maniforld.com/writing/{meta["id"]}/'
    return f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0f1012">
<link rel="icon" href="{FAVICON}">
<title>{e(meta["title"])} · maniforld</title>
<meta name="description" content="{e(meta["summary"])}">
<link rel="canonical" href="{url}">
<meta property="og:site_name" content="maniforld">
<meta property="og:title" content="{e(meta["title"])}">
<meta property="og:description" content="{e(meta["summary"])}">
<meta property="og:url" content="{url}">
<meta property="og:type" content="article">
<meta property="og:locale" content="zh_CN">
{share_tags(meta["title"], meta["summary"], f"essay-{meta['id']}", meta["title"] + " · maniforld")}
<link rel="preload" href="../../assets/portfolio/fonts/lx-serif-600.woff2" as="font" type="font/woff2" crossorigin>
{extra_css}
</head>'''


def ink_art(name, prefix):
    """Repeated plates may define gradients; localize their IDs to each instance."""
    svg = (ART / (name + '.svg')).read_text(encoding='utf-8').strip()
    if prefix == 'cover':
        return svg
    for ident in re.findall(r'\bid="([^"]+)"', svg):
        svg = svg.replace(f'id="{ident}"', f'id="{prefix}-{ident}"')
        svg = svg.replace(f'url(#{ident})', f'url(#{prefix}-{ident})')
    return svg


# Published self-illustration and selected photographs from the linked albums.
# The body still contains every original plate, in manuscript order.
FRONTISPIECES = {
    'san-shan-ji': ('essay/san-shan.webp', 1400, 800),
    'xiaomi-hackathon': ('photos/540096-02.webp', 0, 0),
    'xikesong': ('photos/759752-03.webp', 0, 0),
}


def cover_art(meta):
    if meta['id'] in FRONTISPIECES:
        file, w, h = FRONTISPIECES[meta['id']]
        if file.startswith('photos/'):
            photo = PHOTOS[pathlib.Path(file).stem]
            w, h = photo['w'], photo['h']
        kind = 'landscape' if meta['id'] == 'san-shan-ji' else 'photograph'
        return (f'<div class="cover-art {kind}" aria-hidden="true">'
                f'<img alt="" width="{w}" height="{h}" fetchpriority="high" '
                f'src="../../assets/{file}"></div>')
    if not meta.get('art'):
        return ''
    name, _, place = meta['art'].partition(' ')
    return (f'<div class="cover-art place-{place or "right"} art-{name}" aria-hidden="true">'
            f'{ink_art(name, "cover")}</div>')


def chapter_flow(chapter, no):
    """A pass starts at a figure; keep text before the first figure in place."""
    passes, figure, paragraphs = [], '', []

    def finish():
        if not (figure or paragraphs):
            return
        prose_html = '<div class="pass-text">' + ''.join(paragraphs) + '</div>' if paragraphs else ''
        layout = 'spread' if figure and paragraphs else 'single'
        passes.append(f'        <div class="pass {layout}">{figure}{prose_html}</div>')

    for k, block in enumerate(chapter['blocks'] + [None]):
        for j, aside in enumerate(chapter['asides'], 1):
            if aside['at'] == k:
                finish()
                figure = panel(dict(aside, prefix=f'plate-{no}-{j}'))
                paragraphs = []
        if block is not None:
            paragraphs.append(prose(block))
    finish()
    return chr(10).join(passes)


def exhibition(meta):
    """Read an optional, authored visual section without changing the article body."""
    slug = meta['id']
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', slug):
        raise ValueError(f'Invalid essay id: {slug}')
    assets = ROOT / 'assets' / 'essay' / 'exhibits'
    fragment = assets / f'{slug}.html'
    if not fragment.is_file():
        return '', '', '', ''
    body = fragment.read_text(encoding='utf-8').strip()
    if not body:
        raise ValueError(f'Empty essay exhibit: {slug}')
    if re.search(r'<(?:html|head|body|h1|script)\b', body, re.I):
        raise ValueError(f'Expected a standalone exhibit fragment for {slug}')
    base = '../../assets/essay/exhibits'
    css = f'<link rel="stylesheet" href="{base}/exhibit-base.css">'
    if (assets / f'{slug}.css').is_file():
        css += f'\n<link rel="stylesheet" href="{base}/{slug}.css">'
    js = ''
    if (assets / f'{slug}.js').is_file():
        js = f'<script src="{base}/{slug}.js" defer></script>'
    return ' data-exhibit="yes"', '\n' + css, '<div class="essay-exhibit" id="visual-exhibit" tabindex="-1">\n' + body + '\n</div>', js



def reading_plates(slug, n_chapters):
    """Load typed, local reading-plate metadata. The renderer owns every HTML tag."""
    p = ROOT / 'assets' / 'essay' / 'exhibits' / (slug + '.reading.json')
    if not p.exists():
        return {}
    plates = json.loads(p.read_text(encoding='utf-8'))
    if not isinstance(plates, dict):
        raise ValueError(f'{p}: reading plates must be keyed by chapter')
    for key, plate in plates.items():
        if not re.fullmatch(r'[1-9][0-9]*', key) or not 1 <= int(key) <= n_chapters:
            raise ValueError(f'{p}: invalid chapter {key!r}')
        allowed = {'place', 'class', 'source', 'width', 'height', 'layers', 'beam', 'caption'}
        if not isinstance(plate, dict) or set(plate) != allowed:
            raise ValueError(f'{p}: unexpected fields for chapter {key}')
        def token(s):
            return isinstance(s, str) and re.fullmatch(r'[a-z][a-z0-9-]{0,47}', s)
        def length(v):
            return type(v) is int and 100 <= v <= 2400
        if (plate['place'] not in ('front', 'end') or not token(plate['class'])
            or not token(plate['source']) or not length(plate['width']) or not length(plate['height'])
            or not isinstance(plate['layers'], list) or len(plate['layers']) != 2
            or not all(isinstance(g, str) and all(token(n) for n in g.split(' ')) for g in plate['layers'])
            or (plate['beam'] is not None and not token(plate['beam']))
            or not isinstance(plate['caption'], list) or len(plate['caption']) not in (0, 2)
            or not all(isinstance(c, str) and len(c) <= 72 for c in plate['caption'])):
            raise ValueError(f'{p}: invalid reading plate for chapter {key}')
    return {int(k): v for k, v in plates.items()}


def reading_plate(chapter, plate):
    if not plate:
        return ''
    e = html.escape
    beam = f'<i class="{plate["beam"]}" aria-hidden="true"></i>' if plate['beam'] else ''
    group, inner = plate['layers']
    caption = ('<figcaption aria-hidden="true">' + ''.join(f'<span>{e(c)}</span>' for c in plate['caption'])
               + '</figcaption>') if plate['caption'] else ''
    return (f'<figure class="{plate["class"]}" aria-hidden="true" data-visual="{chapter:02d}">{beam}'
            f'<svg viewBox="0 0 {plate["width"]} {plate["height"]}" role="presentation" focusable="false">'
            f'<g class="{group}"><g class="{inner}"><use href="#{plate["source"]}"/></g></g></svg>{caption}</figure>')


def themed(meta, chs, no, prev, nxt):
    e = html.escape
    theme = meta['theme']
    acc = {int(i) for i in meta.get('accent', '').split(',') if i.strip()}
    title = ''.join(f'<span class="acc">{e(c)}</span>' if i in acc else e(c) for i, c in enumerate(meta['title']))
    long_ = ' long' if len(meta['title']) > 5 else ' solo' if len(meta['title']) == 1 else ''
    if long_ == ' long':   # 长标题在逗号、冒号、破折号后断行，不让单字落到下一行
        for mark in ('，', '：', '——'):
            if mark in title:
                title = title.replace(mark, mark + '<br>', 1)
                break
    art = cover_art(meta)
    exhibit_attr, exhibit_styles, exhibit, exhibit_script = exhibition(meta)
    visual_link = '<a class="visual-link" href="#visual-exhibit">观其形<span aria-hidden="true"> ↓</span></a>' if exhibit else ''
    # Keep each deliberate half of a long title on the same line.
    rows = re.split(r'(?<=[，：])|(?<=——)', meta['title'], maxsplit=1)
    measure = max(map(len, rows))
    toc = ''.join(f'<li><a href="#ch-{i}"><b>{e(c["title"])}</b><span>{e(c["hint"] or c["date"])}</span></a></li>' for i, c in enumerate(chs, 1))
    tabs = ''.join(f'<a href="#ch-{i}"><small>{i:02d}</small><b>{e(c["title"])}</b></a>' for i, c in enumerate(chs, 1))
    body = []
    plates = reading_plates(meta["id"], len(chs))
    for i, c in enumerate(chs, 1):
        scene = c['scene'] or theme
        hint = f'<span class="chapter-hint" aria-hidden="true">{e(c["hint"])}</span>' if c['hint'] else ''
        date = f'<span class="chapter-date">{e(c["date"])}</span>' if c['date'] else '<span class="chapter-date"></span>'
        flow = chapter_flow(c, i)
        layout = 'illustrated' if c['asides'] and meta['group'] in ('photo', 'event') else 'column'
        plate = plates.get(i, {})
        markup = reading_plate(i, plate)
        first_art = chr(10) + '    ' + markup if plate.get('place') == 'front' else ''
        last_art = '    ' + markup + chr(10) if plate.get('place') == 'end' else ''
        body.append(f'''<section class="chapter" id="ch-{i}" data-scene="{scene}" data-layout="{layout}" tabindex="-1" aria-labelledby="ch-{i}-t">
  <div class="wrap">
    <header class="chapter-heading"><span class="chapter-number" aria-hidden="true">{i:02d}</span>{date}{hint}<h2 class="chapter-title" id="ch-{i}-t">{e(c["title"])}</h2></header>{first_art}
    <div class="chapter-grid">
      <div class="chapter-prose">
{flow}
      </div>
    </div>
{last_art}  </div>
</section>''')
    pager = []
    if prev:
        pager.append(f'<a href="../{prev["id"]}/"><small>上一篇</small><b>{e(prev["title"])}</b></a>')
    if nxt:
        pager.append(f'<a href="../{nxt["id"]}/"><small>下一篇</small><b>{e(nxt["title"])}</b></a>')
    pager.append('<a href="../"><small>返回</small><b>全部文章</b></a>')
    note = f'<p class="note">{e(meta["note"])}</p>' if meta.get('note') else ''
    shots = photo_counts().get(meta['id'])
    if shots:
        note += f'<p class="photos-link"><a href="../../photos/#{meta["id"]}">看这篇的照片 · {shots} 张<span aria-hidden="true"> →</span></a></p>'
    return head(meta, '<link rel="stylesheet" href="../../assets/essay/text-font.css">\n<link rel="stylesheet" href="../../assets/essay/essay.css">' + exhibit_styles) + f'''
<body data-scene="{theme}" data-edition="{meta["group"]}" data-essay="{meta["id"]}"{exhibit_attr}>
<!-- 由 tools/build-essays.py 从 content/essays/{meta["id"]}.md 生成，请改源文件 -->
<a class="skip" href="#ch-1">跳到正文</a>
<div class="progress" aria-hidden="true"></div>
<header class="masthead" data-scene="{theme}">
  <a class="brand" href="../../">maniforld</a>
  <nav aria-label="站点导航"><a href="../">全部文章</a><a href="../../works/">作品集</a><a href="../../journey/">轨迹</a><a href="../../photos/">照片</a></nav>
</header>

<section class="cover" data-scene="{theme}">
  <div class="wrap">
    <div class="cover-top"><span>{e(meta.get("kicker", ""))}</span><span>{e(meta.get("range", ym(meta["written"])))}</span></div>
    <h1 class="cover-title{long_}" style="--n:{measure}">{title}</h1>
    <div class="byline"><span class="seal" aria-hidden="true">墨</span>梁博星 / 记</div>
    <div class="cover-bottom">
        <span class="eyebrow"><span>{e(GROUPS[meta["group"]])} · <time datetime="{meta["written"]}">{ym(meta["written"])}</time></span>{e(meta.get("subtitle", ""))}</span>
        {tikuan(meta)}
        <a class="start" href="#ch-1">从第一章读起<span aria-hidden="true">↘</span></a>{visual_link}
    </div>
  </div>
  {art}
</section>
{exhibit + chr(10) if exhibit else ""}
<nav class="chapter-nav" data-scene="{theme}" aria-label="章节">
  <div class="wrap">
    <details class="contents">
      <summary>目录<span class="count"> · {len(chs)} 章</span></summary>
      <div class="cover-panel"><ol>{toc}</ol></div>
    </details>
    <div class="chapter-links">{tabs}</div>
    <button class="mode" type="button" aria-pressed="false" hidden>只读文字</button>
  </div>
</nav>

<main>
{chr(10).join(body)}
</main>

<footer class="essay-end" data-scene="{theme}">
  <div class="wrap">
    <div><span class="series">文章 · {e(GROUPS[meta["group"]])} · {no:03d}</span>{note}<p class="sign">梁博星 / 记</p></div>
    <nav class="pager" aria-label="翻页">{"".join(pager)}</nav>
  </div>
</footer>
<script src="../../assets/essay/essay.js" defer></script>{chr(10) + exhibit_script if exhibit_script else ""}
</body>
</html>
'''


def tikuan(meta):
    """题款：按标点分行；出处（若是引句）另起一行。"""
    e = html.escape
    cols = [c for c in re.split(r'[，。；？！、]+', meta.get('verse', '')) if c]
    if not cols:
        return f'<p class="lead-small">{e(meta["summary"])}</p>'
    cite = f'<cite>{e(meta["cite"])}</cite>' if meta.get('cite') else ''
    return '<p class="tk lg">' + ''.join(f'<span>{e(c)}</span>' for c in cols) + cite + '</p>'


PHOTOS = {p['id']: p for p in json.loads((ROOT / 'data/photos.json').read_text(encoding='utf-8'))['photos']} if (ROOT / 'data/photos.json').exists() else {}


def photo_counts():
    """Photos per essay, from data/photos.json (sets are keyed by essay id)."""
    path = ROOT / 'data/photos.json'
    if not path.exists():
        return {}
    data = json.loads(path.read_text(encoding='utf-8'))
    counts = {}
    for p in data['photos']:
        counts[p['set']] = counts.get(p['set'], 0) + 1
    return counts


def main():
    items = [parse(p) for p in sorted(SRC.glob('*.md'))]
    order = list(GROUPS)
    items.sort(key=lambda it: (order.index(it[0]['group']), [-int(x) for x in it[0]['written'].split('-')]))
    metas = [m for m, _ in items]
    display = [UI_TEXT]
    for i, (meta, body) in enumerate(items):
        out = ROOT / 'writing' / meta['id'] / 'index.html'
        out.parent.mkdir(parents=True, exist_ok=True)
        prev, nxt = (metas[i - 1] if i else None), (metas[i + 1] if i + 1 < len(metas) else None)
        if meta.get('theme'):
            chs = chapters(SRC / f'{meta["id"]}.md', body)
            display.append(display_text(meta, chs))
            out.write_text(themed(meta, chs, i + 1, prev, nxt), encoding='utf-8')
        else:
            out.write_text(page(meta, body, prev, nxt), encoding='utf-8')
    chars = ''.join(sorted(set(''.join(display)) - set(' \n')))
    (ROOT / 'assets/essay/display.txt').write_text(
        '# Generated by tools/build-essays.py: characters set in the display serif on themed essay pages.\n' + chars + '\n', encoding='utf-8')
    index = {
        'note': 'Generated by tools/build-essays.py from content/essays/*.md. Edit the sources, not this file.',
        'groups': [{'id': g, 'name': GROUPS[g]} for g in order],
        'essays': [{k: m[k] for k in ('id', 'title', 'subtitle', 'written', 'group', 'summary', 'verse', 'cite', 'works') if m.get(k)} for m in metas],
    }
    (ROOT / 'data/essays.json').write_text(json.dumps(index, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'{len(metas)} essays → writing/*/index.html, data/essays.json')
    runpy.run_path(str(ROOT / 'tools/stamp-assets.py'), run_name='__main__')  # 给 CSS/JS 链接加版本号


if __name__ == '__main__':
    main()
