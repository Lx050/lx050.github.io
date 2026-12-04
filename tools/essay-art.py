#!/usr/bin/env python3
"""Generate the ink-style SVG art used by the essay pages.

Each motif is drawn procedurally with a fixed seed, so the output is stable:
    python3 tools/essay-art.py          # writes content/essays/art/<name>.svg

Colours use CSS variables (var(--ink), var(--accent), var(--soft)) so one drawing
works on every chapter scene. Add a motif by writing a function and listing it in ART.
"""
import math
import pathlib
import random

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'content/essays/art'


def f(x):
    return f'{x:.1f}'.rstrip('0').rstrip('.')


def svg(w, h, body, label, fit='xMidYMid meet'):
    return (f'<svg class="ink-art" viewBox="0 0 {w} {h}" preserveAspectRatio="{fit}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="{label}">'
            + ''.join(body) + '</svg>\n')


def brush(points, width, color='var(--ink)', taper=True, opacity=1):
    """A brush stroke: a filled outline around a polyline, thinner at the tip."""
    left, right = [], []
    n = len(points)
    for i, (x, y) in enumerate(points):
        x2, y2 = points[min(i + 1, n - 1)]
        x0, y0 = points[max(i - 1, 0)]
        dx, dy = x2 - x0, y2 - y0
        d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d, dx / d
        t = i / (n - 1)
        w = width * ((1 - t * 0.85) if taper else 1) * (0.85 + 0.3 * math.sin(i * 1.7))
        left.append((x + nx * w / 2, y + ny * w / 2))
        right.append((x - nx * w / 2, y - ny * w / 2))
    pts = left + right[::-1]
    d = 'M' + ' L'.join(f'{f(x)} {f(y)}' for x, y in pts) + 'Z'
    return f'<path d="{d}" fill="{color}" opacity="{opacity}"/>'


def wander(x, y, angle, length, steps, rnd, bend=0.25):
    pts = [(x, y)]
    for _ in range(steps):
        angle += rnd.uniform(-bend, bend)
        x += math.cos(angle) * length / steps
        y += math.sin(angle) * length / steps
        pts.append((x, y))
    return pts, angle


def blossom(x, y, r, rnd, color='var(--accent)'):
    out = []
    rot = rnd.uniform(0, 72)
    for k in range(5):
        a = math.radians(rot + k * 72)
        px, py = x + math.cos(a) * r * 0.62, y + math.sin(a) * r * 0.62
        out.append(f'<circle cx="{f(px)}" cy="{f(py)}" r="{f(r * 0.5)}" fill="{color}" opacity="{f(rnd.uniform(.55, .85))}"/>')
    for k in range(7):
        a = rnd.uniform(0, 6.28)
        out.append(f'<line x1="{f(x)}" y1="{f(y)}" x2="{f(x + math.cos(a) * r * .55)}" y2="{f(y + math.sin(a) * r * .55)}" stroke="var(--ink)" stroke-width=".6" opacity=".6"/>')
    out.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r * .16)}" fill="#d9a441"/>')
    return out


def plum():
    """红梅：一枝从右边伸进来的老梅，几朵红花，几粒花苞，几片落瓣。"""
    rnd = random.Random(7)
    body = []
    trunk, a = wander(920, 330, -2.95, 700, 24, rnd, 0.16)
    body.append(brush(trunk, 34))
    tips = []
    for i in (4, 7, 10, 13, 16, 19):
        x, y = trunk[i]
        side = -1 if i % 2 else 1
        br, _ = wander(x, y, a + side * rnd.uniform(.7, 1.2), rnd.uniform(120, 210), 10, rnd, .3)
        body.append(brush(br, 11))
        tips.append(br)
        x2, y2 = br[5]
        tw, _ = wander(x2, y2, a + side * 1.6 + rnd.uniform(-.4, .4), rnd.uniform(40, 80), 6, rnd, .35)
        body.append(brush(tw, 5))
        tips.append(tw)
    tips.append(trunk[14:])
    for br in tips:
        for j in range(2, len(br), 3):
            if rnd.random() < .6:
                x, y = br[j]
                if rnd.random() < .7:
                    body += blossom(x + rnd.uniform(-8, 8), y + rnd.uniform(-8, 8), rnd.uniform(12, 19), rnd)
                else:
                    body.append(f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="4" ry="5.5" fill="var(--accent)" opacity=".9"/>')
    for x, y, r in ((330, 470, 8), (480, 520, 6), (200, 540, 7)):
        body.append(f'<ellipse class="fall" cx="{x}" cy="{y}" rx="{r}" ry="{r * .6}" fill="var(--accent)" opacity=".55" transform="rotate({rnd.randint(0, 90)} {x} {y})"/>')
    return svg(920, 580, body, '一枝红梅')


def night():
    """背景：黑夜里的银河带、零星恒星和几乎看不见的微波背景噪点。"""
    rnd = random.Random(11)
    body = ['<defs><radialGradient id="glow"><stop offset="0" stop-color="var(--ink)" stop-opacity=".35"/>'
            '<stop offset="1" stop-color="var(--ink)" stop-opacity="0"/></radialGradient></defs>']
    noise = ''.join(f'M{rnd.randint(0, 799)} {rnd.randint(0, 799)}h1.4v1.4h-1.4z' for _ in range(500))
    body.append(f'<path d="{noise}" fill="var(--soft)" opacity=".12"/>')   # 微波背景：极淡的噪点
    for _ in range(320):          # 银河：沿一条斜带聚集
        t = rnd.uniform(-1, 1)
        x = 400 + t * 520 + rnd.gauss(0, 30)
        y = 400 - t * 300 + rnd.gauss(0, 46)
        r = abs(rnd.gauss(0, .9)) + .3
        body.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="var(--ink)" opacity="{f(rnd.uniform(.25, .9))}"/>')
    for _ in range(14):           # 亮星
        x, y = rnd.uniform(40, 760), rnd.uniform(40, 760)
        body.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="16" fill="url(#glow)"/>'
                    f'<circle class="twinkle" cx="{f(x)}" cy="{f(y)}" r="1.8" fill="var(--ink)"/>')
    return svg(800, 800, body, '夜空与银河', 'xMidYMid slice')


def mountains():
    """三山：三层远近不同的山脊，淡墨叠染。"""
    rnd = random.Random(3)
    body = []
    for layer, (base, amp, op) in enumerate(((420, 160, .18), (500, 130, .32), (590, 100, .6))):
        pts, x = [], -20
        y = base
        while x < 1020:
            y = base - amp * (0.5 + 0.5 * math.sin(x / (90 + layer * 40) + layer * 2)) * rnd.uniform(.7, 1.1)
            pts.append((x, y))
            x += rnd.uniform(18, 40)
        d = 'M-20 700 L' + ' L'.join(f'{f(px)} {f(py)}' for px, py in pts) + ' L1020 700Z'
        body.append(f'<path d="{d}" fill="var(--ink)" opacity="{op}"/>')
        for _ in range(26 + layer * 10):          # 山脊上的树点
            px, py = rnd.choice(pts)
            body.append(f'<circle cx="{f(px + rnd.uniform(-6, 6))}" cy="{f(py + rnd.uniform(0, 10))}" r="{f(rnd.uniform(2, 5))}" fill="var(--ink)" opacity="{f(op + .1)}"/>')
    body.append('<circle cx="800" cy="150" r="38" fill="var(--accent)" opacity=".85"/>')
    return svg(1000, 700, body, '远近三重山')


def lantern():
    """竹篾成灯：一盏正在成形的灯笼，四面八方还伸着没收拢的竹篾。"""
    rnd = random.Random(5)
    cx, cy, rx, ry = 470, 300, 120, 150
    body = []
    for _ in range(46):                      # 向外散开的竹篾
        a = rnd.uniform(0, 6.283)
        r0 = rnd.uniform(.85, 1.0)
        x0, y0 = cx + math.cos(a) * rx * r0, cy + math.sin(a) * ry * r0
        pts, _ = wander(x0, y0, a + rnd.uniform(-.25, .25), rnd.uniform(120, 300), 8, rnd, .08)
        body.append(brush(pts, rnd.uniform(2.5, 4.5), opacity=f(rnd.uniform(.35, .75))))
    for k in range(-5, 6):                   # 经线
        w = rx * math.cos(k / 6 * math.pi / 2)
        body.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{f(abs(w))}" ry="{ry}" fill="none" stroke="var(--ink)" stroke-width="2.2" opacity=".8"/>')
    for k in range(-4, 5):                   # 纬线
        y = cy + k / 5 * ry
        w = rx * math.sqrt(max(0, 1 - ((y - cy) / ry) ** 2))
        body.append(f'<ellipse cx="{cx}" cy="{f(y)}" rx="{f(w)}" ry="{f(w * .18)}" fill="none" stroke="var(--ink)" stroke-width="1.6" opacity=".6"/>')
    body.append(f'<path d="M{cx} {cy + ry} v40" stroke="var(--accent)" stroke-width="3"/>'
                f'<path d="M{cx - 10} {cy + ry + 40} h20 l-4 50 h-12z" fill="var(--accent)"/>')
    return svg(940, 600, body, '一盏正在成形的灯笼')


def wall():
    """城墙：一段带垛口的砖墙，砖缝里几株草，墙根下一个很小的人。"""
    rnd = random.Random(9)
    body = []
    top = 150
    d = f'M0 {top}'
    for x in range(0, 1000, 80):
        d += f' H{x + 40} V{top - 34} H{x + 80} V{top}'
    d += ' V500 H0Z'
    body.append(f'<path d="{d}" fill="var(--ink)" opacity=".08"/>')
    for row, y in enumerate(range(top, 500, 26)):
        off = 0 if row % 2 else 30
        for x in range(-off, 1000, 60):
            body.append(f'<rect x="{x + 1}" y="{y + 1}" width="58" height="24" fill="none" stroke="var(--ink)" stroke-width="1" opacity="{f(rnd.uniform(.12, .3))}"/>')
    for _ in range(7):                       # 砖缝里的草
        x, y = rnd.uniform(60, 940), rnd.choice(range(top, 470, 26))
        for k in range(4):
            pts, _ = wander(x + k * 3, y, -1.57 + rnd.uniform(-.5, .5), rnd.uniform(14, 30), 4, rnd, .2)
            body.append(brush(pts, 2.2, opacity=.7))
    x0 = 700                                 # 墙根下的人
    body.append(f'<circle cx="{x0}" cy="438" r="7" fill="var(--ink)"/><path d="M{x0 - 7} 447 h14 l2 24 h-18z" fill="var(--ink)"/>'
                f'<rect x="{x0 - 6}" y="471" width="12" height="27" fill="var(--accent)"/>')
    return svg(1000, 500, body, '一段城墙')


def lamp():
    """灯下：一盏灯的光晕，周围几粒很淡的星。"""
    rnd = random.Random(13)
    body = ['<defs><radialGradient id="lampglow"><stop offset="0" stop-color="var(--accent)" stop-opacity=".9"/>'
            '<stop offset=".25" stop-color="var(--accent)" stop-opacity=".35"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></radialGradient></defs>']
    body.append('<circle cx="420" cy="330" r="300" fill="url(#lampglow)"/>')
    body.append('<path d="M420 0 V250" stroke="var(--ink)" stroke-width="1.5" opacity=".5"/>'
                '<path d="M380 250 h80 l-14 34 h-52z" fill="var(--ink)" opacity=".85"/>'
                '<circle cx="420" cy="296" r="10" fill="var(--accent)"/>')
    for _ in range(40):
        x, y = rnd.uniform(0, 840), rnd.uniform(0, 660)
        if math.hypot(x - 420, y - 330) > 220:
            body.append(f'<circle class="twinkle" cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(.8, 2))}" fill="var(--ink)" opacity=".7"/>')
    return svg(840, 660, body, '一盏灯的光晕')


def ring():
    """初雪：雪中的空心圆环雕塑，雪从中间穿过，一个撑伞的人走过。"""
    rnd = random.Random(17)
    body = ['<circle cx="430" cy="250" r="170" fill="none" stroke="var(--ink)" stroke-width="34" opacity=".85"/>',
            '<rect x="380" y="430" width="100" height="60" fill="var(--ink)" opacity=".85"/>',
            '<path d="M0 490 H900" stroke="var(--ink)" stroke-width="1" opacity=".3"/>']
    body.append('<path d="M700 440 a26 18 0 0 1 52 0z" fill="var(--ink)"/><path d="M726 440 v50" stroke="var(--ink)" stroke-width="2"/>'
                '<rect x="719" y="452" width="14" height="38" fill="var(--ink)" opacity=".8"/><rect x="720" y="490" width="12" height="12" fill="var(--ink)" opacity=".25"/>')
    flakes = ''.join(f'M{f(rnd.uniform(0, 900))} {f(rnd.uniform(0, 540))}m-{f(r)} 0a{f(r)} {f(r)} 0 1 0 {f(2 * r)} 0a{f(r)} {f(r)} 0 1 0 -{f(2 * r)} 0'
                     for r in (rnd.uniform(1.2, 3.2) for _ in range(260)))
    body.append(f'<path d="{flakes}" fill="var(--soft)" opacity=".75"/>')
    return svg(900, 540, body, '雪中的圆环')


def spiral():
    """生命：一条对数螺线上的点，中心一圈吸积的光。"""
    rnd = random.Random(19)
    body = []
    for i in range(300):
        t = i / 300 * 5.2 * math.pi
        r = 6 * math.exp(.24 * t)
        for arm in (0, math.pi):
            x = 400 + math.cos(t + arm) * r + rnd.gauss(0, r * .06)
            y = 400 + math.sin(t + arm) * r * .82 + rnd.gauss(0, r * .06)
            if 0 < x < 800 and 0 < y < 800:
                body.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(1 + r / 90)}" fill="var(--ink)" opacity="{f(max(.2, .95 - r / 420))}"/>')
    body.append('<ellipse cx="400" cy="400" rx="46" ry="38" fill="none" stroke="var(--accent)" stroke-width="5" opacity=".9"/>'
                '<circle cx="400" cy="400" r="28" fill="var(--bg)"/>')
    return svg(800, 800, body, '螺线与中心')


def constellation():
    """牺牲与未来：几组连起来的星，像星座。"""
    rnd = random.Random(23)
    body = []
    for _ in range(140):
        body.append(f'<circle cx="{f(rnd.uniform(0, 900))}" cy="{f(rnd.uniform(0, 600))}" r="{f(rnd.uniform(.5, 1.3))}" fill="var(--ink)" opacity="{f(rnd.uniform(.2, .6))}"/>')
    for gx, gy in ((210, 180), (560, 140), (420, 420), (760, 400)):
        pts = [(gx + rnd.uniform(-110, 110), gy + rnd.uniform(-90, 90)) for _ in range(rnd.randint(4, 6))]
        pts.sort()
        body.append('<polyline points="' + ' '.join(f'{f(x)},{f(y)}' for x, y in pts) + '" fill="none" stroke="var(--ink)" stroke-width="1" opacity=".45"/>')
        for x, y in pts:
            body.append(f'<circle class="twinkle" cx="{f(x)}" cy="{f(y)}" r="{f(rnd.uniform(2.4, 4))}" fill="var(--ink)"/>')
    body.append('<circle cx="560" cy="140" r="6" fill="var(--accent)"/>')
    return svg(900, 600, body, '连起来的星')


def manifold():
    """Lx：一张起伏的曲面，用经纬网格画出来。"""
    def P(u, v):
        z = math.sin(u * 1.3) * math.cos(v * 1.1) * 60 + math.exp(-((u - .6) ** 2 + (v + .4) ** 2) * 1.6) * 90
        x = 450 + (u - v) * 150
        y = 320 + (u + v) * 70 - z
        return x, y
    body = []
    n = 24
    for i in range(n + 1):
        u = -2 + 4 * i / n
        line = [P(u, -2 + 4 * j / 60) for j in range(61)]
        body.append('<polyline points="' + ' '.join(f'{f(x)},{f(y)}' for x, y in line) + f'" fill="none" stroke="var(--ink)" stroke-width="1" opacity="{f(.25 + .5 * (i % 4 == 0))}"/>')
        line = [P(-2 + 4 * j / 60, u) for j in range(61)]
        body.append('<polyline points="' + ' '.join(f'{f(x)},{f(y)}' for x, y in line) + f'" fill="none" stroke="var(--ink)" stroke-width="1" opacity="{f(.25 + .5 * (i % 4 == 0))}"/>')
    x, y = P(.6, -.4)
    body.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="7" fill="var(--accent)"/>')
    return svg(900, 640, body, '一张起伏的曲面')


def cracks():
    """壁画：一面赭色的壁，龟裂成块，几处剥落。"""
    rnd = random.Random(29)
    body = ['<rect x="40" y="40" width="620" height="620" fill="var(--accent)" opacity=".08"/>']
    for _ in range(9):                       # 剥落的块
        x, y = rnd.uniform(80, 600), rnd.uniform(80, 600)
        pts = [(x + math.cos(a) * rnd.uniform(14, 46), y + math.sin(a) * rnd.uniform(14, 46)) for a in [k * .9 for k in range(7)]]
        body.append('<polygon points="' + ' '.join(f'{f(px)},{f(py)}' for px, py in pts) + '" fill="var(--bg)" stroke="var(--ink)" stroke-width=".8" opacity=".9"/>')
    def crack(x, y, a, length, w, depth):
        pts, a2 = wander(x, y, a, length, 7, rnd, .45)
        pts = [(min(max(px, 40), 660), min(max(py, 40), 660)) for px, py in pts]
        body.append(brush(pts, w, opacity=.75))
        if depth < 3:
            for _ in range(2):
                px, py = rnd.choice(pts[2:])
                crack(px, py, a2 + rnd.choice((-1, 1)) * rnd.uniform(.6, 1.3), length * .6, w * .6, depth + 1)
    for x, y, a in ((60, 200, .3), (660, 120, 2.5), (300, 660, -1.4), (40, 560, -.4)):
        crack(x, y, a, 380, 4, 0)
    body.append('<rect x="40" y="40" width="620" height="620" fill="none" stroke="var(--ink)" stroke-width="1" opacity=".4"/>')
    return svg(700, 700, body, '龟裂的壁画')


def skeleton():
    """关怀：取景框里只剩一个火柴人骨架，不传画面，只传姿态。"""
    J = {'head': (300, 330), 'neck': (330, 360), 'hip': (440, 400), 'ls': (310, 400), 'le': (280, 450), 'lh': (300, 495),
         'rs': (350, 350), 're': (390, 320), 'rh': (430, 300), 'lk': (480, 460), 'lf': (560, 470), 'rk': (500, 410), 'rf': (580, 440)}
    bones = [('neck', 'hip'), ('neck', 'ls'), ('ls', 'le'), ('le', 'lh'), ('neck', 'rs'), ('rs', 're'), ('re', 'rh'),
             ('hip', 'lk'), ('lk', 'lf'), ('hip', 'rk'), ('rk', 'rf')]
    body = ['<path d="M80 120 h60 M80 120 v60 M720 120 h-60 M720 120 v60 M80 560 h60 M80 560 v-60 M720 560 h-60 M720 560 v-60" stroke="var(--ink)" stroke-width="3" fill="none" opacity=".7"/>',
            '<rect x="80" y="120" width="640" height="440" fill="none" stroke="var(--ink)" stroke-width="1" stroke-dasharray="4 8" opacity=".35"/>',
            '<path d="M100 520 H700" stroke="var(--ink)" stroke-width="1" opacity=".35"/>']
    for a, b in bones:
        (x1, y1), (x2, y2) = J[a], J[b]
        body.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="var(--ink)" stroke-width="7" stroke-linecap="round"/>')
    body.append('<circle cx="300" cy="330" r="22" fill="none" stroke="var(--ink)" stroke-width="7"/>')
    for k, (x, y) in J.items():
        if k != 'head':
            body.append(f'<circle cx="{x}" cy="{y}" r="6" fill="var(--accent)"/>')
    body.append('<circle cx="690" cy="150" r="7" fill="var(--accent)"><animate attributeName="opacity" values="1;.2;1" dur="2s" repeatCount="indefinite"/></circle>')
    return svg(800, 680, body, '取景框里的火柴人骨架')


def tables():
    """西客松：从上往下看的会场，一排排桌子和椅子，其中一张桌旁围着人。"""
    rnd = random.Random(31)
    body = ['<rect x="250" y="20" width="400" height="16" fill="var(--ink)" opacity=".8"/>']
    for r in range(5):
        for c in range(4):
            x, y = 90 + c * 190, 90 + r * 100
            hot = (r, c) == (2, 2)
            body.append(f'<rect x="{x}" y="{y}" width="140" height="44" fill="{"var(--accent)" if hot else "var(--ink)"}" opacity="{".85" if hot else ".22"}"/>')
            for k in range(3):
                body.append(f'<circle cx="{x + 24 + k * 46}" cy="{y + 60}" r="8" fill="none" stroke="var(--ink)" stroke-width="1.5" opacity=".45"/>')
            if hot:
                for px, py in ((x - 14, y + 10), (x + 154, y + 14), (x + 60, y - 16), (x + 96, y - 14)):
                    body.append(f'<circle cx="{px}" cy="{py}" r="9" fill="var(--ink)"/>')
            elif rnd.random() < .5:
                body.append(f'<circle cx="{x + 24 + rnd.randint(0, 2) * 46}" cy="{y + 60}" r="7" fill="var(--ink)" opacity=".6"/>')
    return svg(900, 600, body, '从上往下看的会场')


def rubbing():
    """从拓片到知识：左边一方墨拓，字格里白色笔画，有几格残损；右边几格连成一张关系网。"""
    rnd = random.Random(37)
    X0, Y0, CW, CH, COLS, ROWS = 40, 40, 64, 64, 6, 5
    body = [f'<rect x="{X0 - 16}" y="{Y0 - 16}" width="{COLS * CW + 32}" height="{ROWS * CH + 32}" fill="var(--ink)" opacity=".9"/>']
    for _ in range(140):                     # 拓墨的颗粒
        body.append(f'<circle cx="{f(rnd.uniform(X0 - 14, X0 + COLS * CW + 14))}" cy="{f(rnd.uniform(Y0 - 14, Y0 + ROWS * CH + 14))}" r="{f(rnd.uniform(1, 4))}" fill="var(--bg)" opacity="{f(rnd.uniform(.04, .16))}"/>')
    damaged = {(1, 2), (2, 2), (3, 4), (0, 3), (5, 1)}
    linked = [(1, 0), (4, 2), (0, 4), (5, 3)]
    for c in range(COLS):
        for r in range(ROWS):
            x, y = X0 + c * CW + 12, Y0 + r * CH + 12
            if (c, r) in damaged:
                pts = [(x + 21 + math.cos(a) * rnd.uniform(14, 28), y + 21 + math.sin(a) * rnd.uniform(14, 28)) for a in [k * .9 for k in range(7)]]
                body.append('<polygon points="' + ' '.join(f'{f(px)},{f(py)}' for px, py in pts) + '" fill="var(--bg)" opacity=".18"/>')
                continue
            for _ in range(rnd.randint(3, 5)):   # 一个字：几笔横竖撇点
                k = rnd.random()
                if k < .4:
                    a, b = rnd.uniform(0, 14), rnd.uniform(4, 38)
                    body.append(f'<path d="M{f(x + a)} {f(y + b)} h{f(rnd.uniform(18, 42 - a))}" stroke="var(--bg)" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>')
                elif k < .75:
                    a, b = rnd.uniform(6, 36), rnd.uniform(0, 12)
                    body.append(f'<path d="M{f(x + a)} {f(y + b)} v{f(rnd.uniform(16, 42 - b))}" stroke="var(--bg)" stroke-width="3.2" stroke-linecap="round" opacity=".85"/>')
                else:
                    a, b = rnd.uniform(10, 34), rnd.uniform(6, 30)
                    body.append(f'<path d="M{f(x + a)} {f(y + b)} l{f(rnd.uniform(-14, -6))} {f(rnd.uniform(8, 14))}" stroke="var(--bg)" stroke-width="3" stroke-linecap="round" opacity=".8"/>')
    # 右边的知识网：节点和连线，几条线从字格引出
    nodes = [(540, 110), (660, 150), (590, 240), (740, 270), (560, 350), (700, 390), (830, 180)]
    for i, j in ((0, 1), (1, 2), (2, 3), (2, 4), (4, 5), (3, 5), (1, 6), (3, 6), (0, 2)):
        (x1, y1), (x2, y2) = nodes[i], nodes[j]
        body.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="var(--ink)" stroke-width="1.4" opacity=".45"/>')
    for (c, r), n in zip(linked, (0, 2, 4, 5)):
        x, y = X0 + c * CW + 33, Y0 + r * CH + 33
        nx, ny = nodes[n]
        body.append(f'<rect x="{x - 27}" y="{y - 27}" width="54" height="54" fill="none" stroke="var(--accent)" stroke-width="2"/>')
        body.append(f'<path d="M{x + 27} {y} C{f((x + nx) / 2 + 20)} {y}, {f((x + nx) / 2 - 20)} {ny}, {nx - 12} {ny}" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="5 5" opacity=".8"/>')
    for i, (x, y) in enumerate(nodes):
        hot = i == 2
        body.append(f'<circle cx="{x}" cy="{y}" r="{16 if hot else 10}" fill="{"var(--accent)" if hot else "var(--bg)"}" stroke="var(--ink)" stroke-width="2"/>')
    return svg(880, 420, body, '一方拓片，几个字连成关系网')


def gnomon():
    """立：立一根表，地上一道影；四周是被风吹斜的草。"""
    rnd = random.Random(23)
    body = ['<path d="M40 470 H860" stroke="var(--ink)" stroke-width="1" opacity=".3"/>']
    body.append('<path d="M443 470 L446 200 Q452 192 458 200 L461 470 Z" fill="var(--ink)" opacity=".9"/>')
    body.append('<path d="M446 470 L842 486 L842 474 Z" fill="var(--ink)" opacity=".18"/>')
    body.append(''.join(f'<path d="M{f(470 + k * 36)} 470 v{-10 if k % 5 else -22}" stroke="var(--ink)" stroke-width="1.4" opacity=".45"/>' for k in range(11)))
    for _ in range(46):
        x = rnd.uniform(40, 400); h = rnd.uniform(18, 70); lean = rnd.uniform(14, 36)
        body.append(brush([(x + lean * t * t, 470 - h * t) for t in (0, .25, .5, .75, 1)], rnd.uniform(2, 4.5), opacity=rnd.uniform(.25, .6)))
    body.append('<circle cx="452" cy="178" r="7" fill="var(--accent)"/>')
    return svg(900, 540, body, '立表与影')


ART = {'plum': plum, 'night': night, 'mountains': mountains, 'lantern': lantern, 'wall': wall, 'lamp': lamp, 'ring': ring,
       'spiral': spiral, 'constellation': constellation, 'manifold': manifold, 'cracks': cracks, 'skeleton': skeleton, 'tables': tables,
       'rubbing': rubbing, 'gnomon': gnomon}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in ART.items():
        (OUT / f'{name}.svg').write_text(fn(), encoding='utf-8')
        print(f'content/essays/art/{name}.svg')


if __name__ == '__main__':
    main()
