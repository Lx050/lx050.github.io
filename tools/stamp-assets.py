#!/usr/bin/env python3
"""Add a content hash to the site's own CSS and JS links, so browsers fetch the new file after a change.

The host caches CSS and JS for hours but HTML only for minutes. Without a version
in the URL, a visitor can get new HTML with an old script. This rewrites, in every
published page, each local reference to a .css or .js file under assets/ or vendor/,
and the share-card images in assets/share/ (link-preview services cache those too):
    src="assets/island/exploration-world.js"  ->  src="assets/island/exploration-world.js?v=1a2b3c4d5e6f7a8b"
Paths resolve relative to the page (absolute https://maniforld.com/ links count as root).
Files under assets/portfolio, assets/essay and assets/share get sha1[:8]; everything else sha256[:16]. Re-running only changes stamps whose file changed.

Usage:
    python3 tools/stamp-assets.py           rewrite stale stamps
    python3 tools/stamp-assets.py --check   list stale stamps, exit 1 if any
"""
import hashlib
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
REF = re.compile(r'(?:(?<=["\'`])|(?<=https://maniforld\.com/))((?:\./|(?:\.\./)*))((?:assets|vendor)/[\w./-]+?\.(?:css|js)|assets/share/[\w.-]+\.jpg)(?:\?v=([0-9a-f]+))?(?=["\'`])')
# the portfolio, essay and share-card links have used 8-hex sha1 stamps since before this tool covered everything
SITE = 'https://maniforld.com/'
SHORT = re.compile(r'assets/(?:portfolio|essay|share)/')
SKIP = {'node_modules', 'vendor', '.git', 'docs', 'qa-results', 'tools'}


def digest(path, size, cache={}):
    # 8-hex stamps (the essay and portfolio pages) are sha1, 16-hex stamps are sha256: both formats predate this tool
    key = (path, size)
    if key not in cache:
        algo = hashlib.sha1 if size == 8 else hashlib.sha256
        cache[key] = algo(path.read_bytes()).hexdigest()[:size]
    return cache[key]


def main():
    check = '--check' in sys.argv
    changed, stale, missing = 0, [], set()
    for page in sorted(ROOT.rglob('*.html')):
        rel = page.relative_to(ROOT)
        if SKIP & set(rel.parts[:-1]):
            continue
        text = page.read_text(encoding='utf-8')

        def stamp(m):
            base = ROOT if text.endswith(SITE, 0, m.start()) else page.parent
            target = (base / (m.group(1) + m.group(2))).resolve()
            if not target.is_file():
                missing.add(f'{rel}: {m.group(2)}')
                return m.group(0)
            old = m.group(3)
            new = digest(target, 8 if SHORT.match(m.group(2)) else 16)
            if old != new:
                stale.append(f'{rel}: {m.group(2)}')
            return f'{m.group(1)}{m.group(2)}?v={new}'

        out = REF.sub(stamp, text)
        if out != text:
            changed += 1
            if not check:
                page.write_text(out, encoding='utf-8')
    for m in sorted(missing):
        print('missing file:', m)
    if check:
        for s in stale:
            print('stale stamp:', s)
        print(f'{len(stale)} stale stamp(s)')
        sys.exit(1 if stale else 0)
    print(f'stamped asset links in {changed} page(s)')


if __name__ == '__main__':
    main()
