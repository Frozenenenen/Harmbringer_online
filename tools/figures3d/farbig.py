"""Coloured figures: bodies from pictures (koerper.py, pictures and models in Kevin's ComfyUI: farbe.py) with weapons from the kit."""
import os, numpy as np
from kit import *
from things import *
from gear import *
from arms import *
from koerper import koerper, beilage
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'modelle')
D = lambda *a: np.array(a, float) / np.linalg.norm(a)
UP = D(-.03, -.05, 1)
# base, edge, hollow, tint: the same clay as before, now with real colours
HOLZ, DUNKEL, EISEN, LEDER, GOLD, KRAUT = (.50, .74, .14, (1, .69, .42)), (.36, .60, .10, (1, .70, .46)), (.52, .92, .12, (.90, .95, 1)), (.44, .68, .10, (1, .62, .36)), (.78, 1., .22, (1, .76, .28)), (.48, .78, .14, (.72, .86, .42))
def leib(f, name, **k): return koerper(f, os.path.join(M, f'{name}.glb'), **k)

def bauer():
    f = Fig('bauer'); J = leib(f, 'bauer', H=1.86, hand=.14, saum=.74, hands=(dict(at=(-.38, -.30, 1.12), axis=UP), None), chest=(3, 0, -6), head=(-4, 0, 6), feet=((-.15, .05, -14), (.14, -.10, 6))); f.clay('Gabel', pitchfork(), HOLZ, 1.8, R=frame(UP, (1, .35, 0)), t=J['handR']); return f
def zombie():
    f = Fig('zombie'); leib(f, 'zombie', H=1.80, saum=.80, hands=(dict(at=(-.26, -.52, 1.28), dir=(.1, -1, .05), palm=(.2, 0, -1)), dict(at=(.29, -.44, 1.08), dir=(-.1, -1, -.25), palm=(-.2, 0, -1))), poles=((-1, .3, -.6), (1, .3, -.6)), chest=(12, 6, -8), head=(4, 0, 8), feet=((-.17, .10, -20), (.16, -.14, 12)))
    return dummy(f)
def hexe():
    f = Fig('hexe'); J = leib(f, 'hexe', H=1.80, hand=.14, saum=.12, hands=(dict(at=(-.40, -.30, 1.10), axis=UP), dict(at=(.34, -.34, 1.10), axis=D(.25, -.35, 1))), poles=((-1, .6, -.5), (.9, .6, -.5)), chest=(4, 0, -5), head=(-2, 0, -5)); f.clay('Stab', staff(), HOLZ, 2.4, R=frame(UP), t=J['handR']); f.clay('Kraeuter', herbs(), KRAUT, 2.2, R=frame(D(.25, -.35, 1)), t=J['handL']); return f
def dummy(f): f.clay('Wurzel', pouch(), LEDER, .5, k=.01, t=f.J['hip'] + V(0, .05, .1)); return f      # the baker wants at least one part from the kit
def wings(f, name, at, k, raise_=0, back=0, tilt=0, tris=3., bild='fluegel'):
    """Pair of painted wings; at = root of the left one, raise_ = degrees upwards, back = swept back, tilt = top leaning back."""
    R = rot(-tilt, 0, 0) @ rot(0, 0, back) @ rot(0, -raise_, 0)
    for s, x in (('R', -1), ('L', 1)): beilage(f, name + s, os.path.join(M, bild + '.glb'), np.diag([x, 1, 1]) @ R, k, np.array(at) * (x, 1, 1), tris)
def seraph():
    f = Fig('seraph'); J = leib(f, 'seraph', H=2.02, saum=.10, hands=(dict(at=(-.42, -.32, 1.14), dir=(-.35, -.8, .15), palm=(.1, -.5, 1)), dict(at=(.42, -.32, 1.14), dir=(.35, -.8, .15), palm=(-.1, -.5, 1))), poles=((-1, .3, -.6), (1, .3, -.6)), feet=((-.12, .02, -8), (.12, -.05, 8)))
    c = J['shoulderL']; wings(f, 'Fluegel', (.07, c[1] + .13, c[2] - .10), 1.42, 24, 14, 6, 3.4); wings(f, 'Kopffluegel', (.06, c[1] + .15, c[2] + .0), .95, 62, 16, 8, 2.); wings(f, 'Fussfluegel', (.07, c[1] + .15, c[2] - .30), 1.05, -30, 18, 0, 2.)
    for s, x in (('R', -1), ('L', 1)): f.J['fluegel' + s] = np.array([x * .07, c[1] + .13, c[2] - .10])
    return dummy(f).scale_all(1.30)
UNITS = dict(bauer=bauer, zombie=zombie, hexe=hexe, seraph=seraph)
