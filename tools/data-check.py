#!/usr/bin/env python3
"""Check the site's data files (data/works.json, data/media.json, data/cv.json).

Usage:
    python3 tools/data-check.py              # check the live data
    python3 tools/data-check.py --example    # also check data/cv.example.json

Errors (exit code 1) block publishing; warnings are things still to fill in.
Checks, beyond JSON Schema (needs `pip install jsonschema`, skipped with a warning if missing):
  - ids unique within works, media, CV records and orgs; aliases do not collide
  - every reference resolves: districts, tags, media, works, orgs, posters, view patterns
  - every address in 旧庭院's list of places (assets/island/links.js) is a work's link in works.json,
    or is listed in ISLAND_ONLY with the reason; works the island does not show are reported
  - localized text has every required locale (zh-Hans + en); empty strings are reported as to-do
  - repo: media files exist on disk
  - nothing that looks private (phone numbers, ID numbers, street addresses) is in the public CV
"""
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / 'data'
errors, warnings = [], []


def err(where, msg):
    errors.append(f'{where}: {msg}')


def warn(where, msg):
    warnings.append(f'{where}: {msg}')


def load(name):
    p = DATA / name
    try:
        return json.loads(p.read_text(encoding='utf-8'))
    except FileNotFoundError:
        err(name, 'missing')
    except json.JSONDecodeError as e:
        err(name, f'invalid JSON: {e}')
    return None


def schema_check(doc, schema_name, label):
    try:
        from jsonschema import Draft202012Validator
        from referencing import Registry, Resource
    except ImportError:
        warn(label, 'jsonschema not installed; structural checks skipped (pip install jsonschema)')
        return
    resources = []
    for f in (DATA / 'schema').glob('*.schema.json'):
        s = json.loads(f.read_text(encoding='utf-8'))
        resources.append((s['$id'], Resource.from_contents(s)))
    registry = Registry().with_resources(resources)
    schema = json.loads((DATA / 'schema' / schema_name).read_text(encoding='utf-8'))
    v = Draft202012Validator(schema, registry=registry)
    for e in sorted(v.iter_errors(doc), key=lambda e: list(e.absolute_path)):
        path = '/'.join(str(p) for p in e.absolute_path) or '(root)'
        err(label, f'{path}: {e.message[:200]}')


def walk_text(value, where, required, todo_ok=False):
    """Localized text: plain string, or {locale: string} with every required locale."""
    if value is None:
        return
    if isinstance(value, str):
        if not value.strip():
            (warn if todo_ok else err)(where, 'empty — to fill in')
        return
    if isinstance(value, dict):
        for loc in required:
            if loc not in value:
                err(where, f'missing locale {loc}')
            elif not value[loc].strip():
                (warn if todo_ok else err)(where, f'{loc} empty — to fill in')


def unique(items, label, key='id'):
    seen = {}
    for i, it in enumerate(items):
        k = it.get(key)
        if k in seen:
            err(label, f'duplicate id "{k}" (items {seen[k]} and {i})')
        seen[k] = i
        for a in it.get('aliases', []):
            if a in seen:
                err(label, f'alias "{a}" of "{k}" collides with an id')
    return set(seen)


def check_works(works, media_ids):
    req = works.get('locales', {}).get('required', ['zh-Hans', 'en'])
    districts = unique(works['districts'], 'works.districts')
    tags = set(works['tags'])
    for tid, label in works['tags'].items():
        walk_text(label, f'works.tags.{tid}', req)
    for d in works['districts']:
        for f in ('name', 'pigment', 'blurb'):
            walk_text(d.get(f), f'works.districts.{d["id"]}.{f}', req)
    ids = unique(works['works'], 'works.works')
    for w in works['works']:
        at = f'works.{w["id"]}'
        if w['district'] not in districts:
            err(at, f'unknown district "{w["district"]}"')
        for t in w.get('tags', []):
            if t not in tags:
                err(at, f'unknown tag "{t}"')
        for f in ('name', 'tagline', 'summary', 'hosting'):
            walk_text(w.get(f), f'{at}.{f}', req)
        m = w.get('media', {})
        for slot in ('cover', 'video', 'model'):
            if slot in m and m[slot] not in media_ids:
                err(at, f'media.{slot} "{m[slot]}" not in media.json')
        for g in m.get('gallery', []):
            if g not in media_ids:
                err(at, f'media.gallery "{g}" not in media.json')
        if w['status'] == 'live' and not w.get('links', {}).get('site'):
            warn(at, 'status is live but there is no links.site')
    feats = sorted(w['featured'] for w in works['works'] if 'featured' in w)
    if feats != list(range(1, len(feats) + 1)):
        err('works', f'featured positions should be 1..{len(feats)} without gaps, got {feats}')
    return ids, tags


def check_media(media):
    ids = unique(media['items'], 'media.items')
    by_id = {m['id']: m for m in media['items']}
    srcs = []
    for m in media['items']:
        at = f'media.{m["id"]}'
        srcs.append((at, m['src']))
        for name, v in m.get('variants', {}).items():
            srcs.append((f'{at}.variants.{name}', v['src']))
        if m['kind'] in ('image', 'video'):
            if 'alt' not in m:
                err(at, 'images and videos need alt text')
            else:
                walk_text(m['alt'], f'{at}.alt', ['zh-Hans', 'en'])
        if m['kind'] == 'video' and 'poster' not in m:
            warn(at, 'video without a poster image')
        if 'poster' in m and (m['poster'] not in by_id or by_id[m['poster']]['kind'] != 'image'):
            err(at, f'poster "{m["poster"]}" is not an image item')
        if 'credit' in m:
            for f in ('title', 'by', 'instrument'):
                walk_text(m['credit'].get(f), f'{at}.credit.{f}', ['zh-Hans', 'en'])
    for at, src in srcs:
        if src.startswith('repo:'):
            if not (ROOT / src[5:]).is_file():
                err(at, f'file not found: {src[5:]}')
        elif src.startswith('r2:') and 'r2' not in media['bases']:
            err(at, 'r2: source but no bases.r2 configured')
    return ids


PRIVATE = [
    (re.compile(r'(?<!\d)1[3-9]\d{9}(?!\d)'), 'looks like a mainland mobile number'),
    (re.compile(r'(?<!\d)\d{17}[\dXx](?!\d)'), 'looks like a national ID number'),
    (re.compile(r'(路|街|巷|弄|号楼|单元|室)\d|\d+(号|室)'), 'looks like a street address'),
]
PRIVATE_KEYS = {'phone', 'mobile', 'tel', 'address', 'idNumber', 'passport', 'birthday', 'birthdate', 'wechat'}


def scan_private(node, where):
    if isinstance(node, dict):
        for k, v in node.items():
            if k in PRIVATE_KEYS:
                err(f'{where}.{k}', 'private field in a public file — move it to data/cv.private.json')
            scan_private(v, f'{where}.{k}')
    elif isinstance(node, list):
        for i, v in enumerate(node):
            scan_private(v, f'{where}[{i}]')
    elif isinstance(node, str):
        for rx, why in PRIVATE:
            if rx.search(node) and not where.endswith(('applicationNo', 'publicationNo', 'grantNo', 'registrationNo', 'credentialId', 'doi')):
                err(where, why)


def check_cv(cv, label, work_ids, tag_ids, media_ids, strict):
    req = cv.get('locales', {}).get('required', ['zh-Hans', 'en'])
    todo = not strict
    p = cv['person']
    for f in ('name', 'headline', 'summary'):
        walk_text(p.get(f), f'{label}.person.{f}', req, todo_ok=todo)
    if p.get('photo') and p['photo'] not in media_ids:
        err(f'{label}.person', f'photo "{p["photo"]}" not in media.json')
    orgs = set(cv['orgs'])
    for oid, o in cv['orgs'].items():
        walk_text(o.get('name'), f'{label}.orgs.{oid}.name', req)
        if o.get('parent') and o['parent'] not in orgs:
            err(f'{label}.orgs.{oid}', f'unknown parent "{o["parent"]}"')
    rec_ids = unique(cv['records'], f'{label}.records')
    clash = rec_ids & orgs
    if clash:
        err(label, f'ids used both as org and record: {sorted(clash)}')
    for r in cv['records']:
        at = f'{label}.{r["id"]}'
        for f in ('org', 'issuer'):
            if r.get(f) and r[f] not in orgs:
                err(at, f'{f} "{r[f]}" not in orgs')
        for w in r.get('works', []):
            if w not in work_ids:
                err(at, f'work "{w}" not in works.json')
        for t in r.get('tags', []):
            if t not in tag_ids:
                err(at, f'tag "{t}" not in the works.json tag vocabulary')
        for m in r.get('media', []) + [e['media'] for e in r.get('evidence', []) if 'media' in e]:
            if m not in media_ids:
                err(at, f'media "{m}" not in media.json')
        for f in ('title', 'role', 'field', 'summary', 'venue', 'rank'):
            walk_text(r.get(f), f'{at}.{f}', req)
        for i, h in enumerate(r.get('highlights', [])):
            walk_text(h, f'{at}.highlights[{i}]', req)
        if r.get('expectedEnd') and r.get('end') is not None:
            warn(at, 'expectedEnd is only meaningful while end is null (ongoing)')
        if r.get('start') and r.get('end') and r['end'] < r['start']:
            err(at, f'ends ({r["end"]}) before it starts ({r["start"]})')
        people = r.get('authors', []) + r.get('team', [])
        if people and not any(x.get('me') for x in people):
            warn(at, 'no author/team member is marked "me": true')
    seen_skills = set()
    for g in cv.get('skills', []):
        at = f'{label}.skills.{g["id"]}'
        if g['id'] in seen_skills or g['id'] in rec_ids or g['id'] in orgs:
            err(at, 'duplicate id')
        seen_skills.add(g['id'])
        walk_text(g.get('name'), f'{at}.name', req)
        walk_text(g.get('summary'), f'{at}.summary', req)
        for r in g.get('records', []):
            if r not in rec_ids:
                err(at, f'record "{r}" not in records')
        for w in g.get('works', []):
            if w not in work_ids:
                err(at, f'work "{w}" not in works.json')
        for i, it in enumerate(g.get('items', [])):
            walk_text(it, f'{at}.items[{i}]', req)
        for t in g.get('tags', []):
            if t not in tag_ids:
                err(at, f'tag "{t}" not in the works.json tag vocabulary')
    for vid, v in cv.get('views', {}).items():
        for pat in v.get('include', []) + v.get('exclude', []):
            if pat.endswith('*'):
                if rec_ids and not any(i.startswith(pat[:-1]) for i in rec_ids):
                    warn(f'{label}.views.{vid}', f'pattern "{pat}" matches nothing yet')
            elif pat not in rec_ids:
                err(f'{label}.views.{vid}', f'unknown record "{pat}"')
        for h in v.get('highlight', []):
            if h not in rec_ids:
                err(f'{label}.views.{vid}', f'highlight "{h}" not a record')
    scan_private({k: v for k, v in cv.items() if k != '$schema'}, label)


# Addresses 旧庭院 shows that are not portfolio works, and why.
ISLAND_ONLY = {
    'https://nuanling.maniforld.com/app/': '暖聆 的应用页，作品集里属于 暖聆 一件',
    'https://rss.maniforld.com': '自托管的 RSS 阅读服务，不是作品',
    'https://vault.maniforld.com': '自托管的 Vaultwarden 密码库，不是作品',
    'https://github.com/Lx050': 'GitHub 主页，不是作品',
}
# On the island, not yet decided whether it belongs in works.json: reported as a warning, not an error.
ISLAND_PENDING = set()


def norm_url(u):
    return u.rstrip('/') if u.count('/') <= 3 else u


def check_island_links(works):
    src = (ROOT / 'assets/island/links.js').read_text(encoding='utf-8')
    places = re.findall(r"\{zone:\d+,title:'([^']*)',desc:'[^']*',url:'([^']*)'", src)
    if not places:
        err('assets/island/links.js', 'no places found')
        return
    listed = {norm_url(u) for w in works.get('works', []) for u in (w.get('links') or {}).values() if isinstance(u, str)}
    island = set()
    listed_only = re.findall(r"\{title:'([^']*)',desc:'[^']*',url:'([^']*)'\}", src)
    for title, url in listed_only:
        island.add(norm_url(url))
        if norm_url(url) not in listed:
            err('assets/island/links.js', f'listed {title} ({url}) is not a link of any work in works.json')
    for title, url in places:
        island.add(norm_url(url))
        if norm_url(url) in listed or url in ISLAND_ONLY:
            continue
        (warn if url in ISLAND_PENDING else err)('assets/island/links.js', f'{title} ({url}) is not a link of any work in works.json; add the work or list it in ISLAND_ONLY with the reason')
    missing = [w['id'] for w in works.get('works', []) if w.get('links') and not any(norm_url(u) in island for u in w['links'].values() if isinstance(u, str))]
    if missing:
        warn('assets/island/links.js', f'{len(missing)} work(s) with a link have no place on the island: ' + ', '.join(missing))


def main():
    example = '--example' in sys.argv
    works, media, cv = load('works.json'), load('media.json'), load('cv.json')
    if works:
        schema_check(works, 'works.schema.json', 'works.json')
        check_island_links(works)
    if media:
        schema_check(media, 'media.schema.json', 'media.json')
    if cv:
        schema_check(cv, 'cv.schema.json', 'cv.json')
    if errors:
        return report()
    media_ids = check_media(media)
    work_ids, tag_ids = check_works(works, media_ids)
    check_cv(cv, 'cv', work_ids, tag_ids, media_ids, strict=False)
    if example:
        ex = load('cv.example.json')
        if ex:
            schema_check(ex, 'cv.schema.json', 'cv.example.json')
            check_cv(ex, 'cv.example', work_ids, tag_ids, media_ids, strict=True)
    gi = (ROOT / '.gitignore').read_text(encoding='utf-8') if (ROOT / '.gitignore').exists() else ''
    if 'data/cv.private.json' not in gi:
        err('.gitignore', 'data/cv.private.json must be git-ignored')
    print(f'works {len(work_ids)} · tags {len(tag_ids)} · media {len(media_ids)} · cv records {len(cv["records"])}')
    return report()


def report():
    for w in warnings:
        print('  warn ', w)
    for e in errors:
        print('  ERROR', e)
    print(f'{len(errors)} error(s), {len(warnings)} warning(s)')
    return 1 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
