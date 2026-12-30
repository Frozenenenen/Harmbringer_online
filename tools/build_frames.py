#!/usr/bin/env python3
"""Drawn frames for the windows and bars (theme.css, border-image) from engraved pictures on black.

  python tools/build_frames.py rahmen_1371 <picture.png> <margin px>
      square frame -> assets/ui/rahmen/rahmen_1371.webp, 900 x 900 without the empty margin. The size of its corners in these
      900 px stands in theme.css (--ecke, border-image-slice); the sides between them repeat as a whole ("round").
  python tools/build_frames.py leiste_1371 <picture.png> <top> <bottom> <from> <to>
      long strip -> 128 px high, mirrored, repeats without a seam.
      Also writes leiste_1371_v.webp: the same strip standing up (top edge turned to the left) for the left border of the
      sidebar (--leiste-v), so it is one unbroken line like the bar below (Kevin, 30.12.2026).
  python tools/build_frames.py senkrecht                    stand up all existing strips again (leiste_*_v.webp)
  python tools/build_frames.py grund <picture.png>        dark ground, 512 x 512, mirrored to tile
Black becomes transparent (alpha from the brightness), so the colour of the window shines through."""
import pathlib, sys
import numpy as np
from PIL import Image

OUT = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'ui' / 'rahmen'
TINT = np.array([1.0, 0.93, 0.80])        # old bone


def ink(img):
    """grey engraving on black -> tinted RGBA; dark lines stay dark, only the empty black disappears"""
    from scipy.ndimage import gaussian_filter, maximum_filter
    g = np.asarray(img.convert('L')).astype(float) / 255
    body = np.clip((gaussian_filter(maximum_filter(g, 7), 2.5) - 0.12) * 6, 0, 1)
    tone = np.clip((g - 0.04) * 0.86, 0, 1)
    return np.dstack([tone[..., None] * TINT, body])


def save(a, name, q=82):
    OUT.mkdir(parents=True, exist_ok=True); p = OUT / f'{name}.webp'
    Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(p, quality=q, method=6); print(p.name, a.shape[1::-1], p.stat().st_size // 1024, 'KB')


def scaled(a, w, h):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(float) / 255


def frame(name, src, margin, S=900):
    im = Image.open(src); save(scaled(ink(im.crop((margin, margin, im.width - margin, im.height - margin))), S, S), name)


def strip(name, src, y0, y1, x0, x1, H=128):
    a = ink(Image.open(src))[y0:y1, x0:x1]; a = np.concatenate([a, a[:, ::-1]], 1); save(scaled(a, round(a.shape[1] * H / a.shape[0]), H), name)
    upright(name)


def upright(name):
    """leiste_x.webp -> leiste_x_v.webp, turned a quarter to the left: its top (outer) edge becomes the left edge."""
    im = Image.open(OUT / f'{name}.webp'); p = OUT / f'{name}_v.webp'; im.rotate(90, expand=True).save(p, quality=82, method=6); print(p.name, im.size[::-1])


def ground(name, src, S=256):
    g = np.asarray(Image.open(src).convert('RGB').resize((S, S), Image.LANCZOS)).astype(float) / 255; g = (g - g.mean((0, 1))) * 0.8 + 0.15
    g = np.concatenate([g, g[:, ::-1]], 1); save(np.concatenate([g, g[::-1]], 0), name, 70)


if __name__ == '__main__':
    if sys.argv[1:] == ['senkrecht']:
        for f in sorted(OUT.glob('leiste_*.webp')):
            if not f.stem.endswith('_v'): upright(f.stem)
        sys.exit()
    if len(sys.argv) < 3: sys.exit(__doc__)
    n, src, *v = sys.argv[1:]; v = [int(x) for x in v]
    (ground if n.startswith('grund') else frame if n.startswith('rahmen') else strip)(n, src, *v)
