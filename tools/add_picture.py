#!/usr/bin/env python3
"""Puts new pictures into the game as WebP (Kevin, 26.12.2026). ComfyUI still delivers JPG; this converts from that original.

  python tools/add_picture.py story <file.jpg>=<name> [...]          -> assets/story/<name>.webp
  python tools/add_picture.py ui/icons <file.jpg>=<name> [...]       -> assets/ui/icons/<name>.webp
Without "=<name>" the name comes from the file: Nr_812_ort_x_tag_v1a.jpg -> ort_x_tag. An older picture of the same name (JPG) is
removed. Afterwards run: python tools/build_ui_art.py
Names in world_data.js and index.html keep the ending .jpg; the game looks up in data/ui_art.js which pictures are WebP."""
import pathlib, re, sys
from PIL import Image

ASSETS = pathlib.Path(__file__).resolve().parent.parent / 'assets'
QUALITY = {'story': 60}      # measured on 10 pictures: 18 % smaller than JPG 74 and slightly closer to the original


def add(folder, src, name=None):
    src = pathlib.Path(src); name = name or re.sub(r'^Nr_\d+_|_v\d+[a-z]$', '', src.stem)
    out = ASSETS / folder / f'{name}.webp'; out.parent.mkdir(parents=True, exist_ok=True)
    Image.open(src).convert('RGB').save(out, quality=QUALITY.get(folder, 85), method=6)
    out.with_suffix('.jpg').unlink(missing_ok=True)
    return out


if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    for a in sys.argv[2:]:
        src, _, name = a.partition('='); out = add(sys.argv[1], src, name or None); print(out.relative_to(ASSETS), out.stat().st_size // 1024, 'KB')
