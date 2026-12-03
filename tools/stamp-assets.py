#!/usr/bin/env python3
"""Add a content hash to the site's own CSS and JS links, so browsers fetch the new file after a change.

The host caches CSS and JS for hours but HTML only for minutes. Without a version
in the URL, a visitor can get new HTML with an old stylesheet. This rewrites, in
every page,
    href="../assets/portfolio/site.css"  ->  href="../assets/portfolio/site.css?v=1a2b3c4d"
for files under assets/portfolio/ and assets/essay/, and for the share-card images in
assets/share/ (link-preview services cache those as well). Re-running only changes stamps
whose file changed. tools/build-essays.py runs it after writing the essay pages.

Usage:
    python3 tools/stamp-assets.py
"""
import hashlib
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
REF = re.compile(r'((?:\.\./)*)(assets/(?:portfolio|essay)/[\w.-]+\.(?:css|js)|assets/share/[\w.-]+\.jpg)(\?v=[0-9a-f]+)?(?=["\'`])')
SKIP = {'node_modules', 'vendor', '.git'}


def digest(path, cache={}):
    if path not in cache:
        cache[path] = hashlib.sha1(path.read_bytes()).hexdigest()[:8]
    return cache[path]


def main():
    changed = 0
    for page in sorted(ROOT.rglob('*.html')):
        if SKIP & set(page.relative_to(ROOT).parts):
            continue
        text = page.read_text(encoding='utf-8')

        def stamp(m):
            target = ROOT / m.group(2)
            if not target.exists():
                return m.group(0)
            return f'{m.group(1)}{m.group(2)}?v={digest(target)}'

        new = REF.sub(stamp, text)
        if new != text:
            page.write_text(new, encoding='utf-8')
            changed += 1
    print(f'stamped asset links in {changed} page(s)')


if __name__ == '__main__':
    main()
