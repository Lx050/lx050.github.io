#!/usr/bin/env python3
"""Rebuild the self-hosted serif subset used by the portfolio (index.html, works/, writing/, journey/, world.html).

Usage:
    pip install fonttools brotli
    python3 tools/portfolio-font-subset.py /path/to/dir-with-NotoSerifSC-{Regular,SemiBold}.otf

The source fonts are Noto Serif SC (SIL Open Font License 1.1) from
https://github.com/notofonts/noto-cjk (Serif/SubsetOTF/SC). Run this again
after editing data/*.json (works, CV, media credits) so new characters are covered;
missing glyphs fall back to the system serif.
"""
import pathlib
import sys

from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCES = [ROOT / 'index.html', ROOT / 'world.html', *(ROOT / d / 'index.html' for d in ('works', 'writing', 'journey')), *sorted((ROOT / 'assets/portfolio').glob('*.js')), ROOT / 'assets/essay/display.txt', *sorted(p for p in (ROOT / 'data').glob('*.json') if p.name != 'cv.private.json')]
EXTRA = (
    ''.join(chr(c) for c in range(0x20, 0x7F))
    + '〇一二三四五六七八九十百千壹贰叁肆伍陆柒捌玖拾'
    + '，。、；：？！“”‘’（）《》〈〉「」『』【】—…·～'
)


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    src = pathlib.Path(sys.argv[1])
    text = EXTRA + ''.join(p.read_text(encoding='utf-8') for p in SOURCES)
    chars = sorted({ch for ch in text if ord(ch) >= 0x20})
    out = ROOT / 'assets/portfolio/fonts'
    out.mkdir(parents=True, exist_ok=True)
    for weight, name in (('400', 'Regular'), ('600', 'SemiBold')):
        opts = subset.Options()
        opts.flavor = 'woff2'
        opts.layout_features = ['*']
        opts.name_IDs = ['*']
        opts.notdef_outline = True
        font = subset.load_font(str(src / f'NotoSerifSC-{name}.otf'), opts)
        sub = subset.Subsetter(opts)
        sub.populate(text=''.join(chars))
        sub.subset(font)
        target = out / f'lx-serif-{weight}.woff2'
        subset.save_font(font, str(target), opts)
        print(f'{target.relative_to(ROOT)}: {len(chars)} chars, {target.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
