#!/usr/bin/env python3
"""Puts index.html together from src/ (page.html, style.css, theme.css and the scripts listed in order.txt).

  python tools/build_index.py            # write index.html
  python tools/build_index.py --check    # only compare: fails if index.html is not what src/ gives

The game must start by double click (file://), where browsers refuse local ES modules. The sources are therefore
joined to one module: all files share one scope, no import/export between them. Never edit index.html by hand."""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'src', ROOT / 'index.html'


def read(p): return (SRC / p).read_text(encoding='utf-8').rstrip('\n')


def build():
    order = [l.strip() for l in read('order.txt').splitlines() if l.strip() and not l.startswith('#')]
    files = {p.relative_to(SRC).as_posix() for p in SRC.rglob('*.js')}
    if files != set(order) or len(order) != len(set(order)):
        sys.exit(f'src/order.txt does not match the files: {sorted(files ^ set(order)) or "listed twice"}')
    js = '\n'.join(f'// ##### src/{f} #####\n{read(f)}' for f in order)
    page = read('page.html')
    return page.replace('/*@style*/', read('style.css') + read('theme.css'), 1).replace('//@scripts', js, 1) + '\n'


if __name__ == '__main__':
    new = build()
    if '--check' in sys.argv:
        if OUT.read_text(encoding='utf-8') != new: sys.exit('index.html differs from src/ - run python tools/build_index.py (and never edit index.html by hand)')
        print('index.html matches src/')
    else:
        OUT.write_text(new, encoding='utf-8'); print(f'index.html: {new.count(chr(10))} lines')
