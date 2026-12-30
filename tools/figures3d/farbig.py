"""Coloured figures: bodies from pictures (koerper.py, pictures and models in Kevin's ComfyUI: farbe.py) with weapons from the kit."""
import os, numpy as np
from kit import *
from things import *
from gear import *
from units_spirits import flames
from units_dead import rosary, bell
from arms import *
from koerper import koerper, beilage
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'modelle')
D = lambda *a: np.array(a, float) / np.linalg.norm(a)
UP = D(-.03, -.05, 1)
# base, edge, hollow, tint: the same clay as before, now with real colours
HOLZ, DUNKEL, EISEN, LEDER, GOLD, KRAUT = (.50, .74, .14, (1, .69, .42)), (.36, .60, .10, (1, .70, .46)), (.52, .92, .12, (.90, .95, 1)), (.44, .68, .10, (1, .62, .36)), (.78, 1., .22, (1, .76, .28)), (.48, .78, .14, (.72, .86, .42))
# joints read from the picture (x, height in metres) where the outline does not tell them: neck, then shoulder elbow wrist hand of the right and of the left arm (the figure's own right = left in the picture)
ARM = {'ghul': ((0, 1.50), (-.17, 1.58), (-.44, 1.42), (-.53, 1.08), (-.55, .92), (.24, 1.50), (.44, 1.28), (.46, .92), (.47, .78)),
 'geist': ((0, 1.60), (-.18, 1.50), (-.26, 1.20), (-.42, 1.08), (-.47, .97), (.25, 1.50), (.37, 1.23), (.52, 1.02), (.58, .95)),
 'wasserleiche': ((0, 1.50), (-.32, 1.38), (-.50, 1.12), (-.58, .85), (-.58, .72), (.30, 1.38), (.46, 1.12), (.57, .82), (.60, .70)),
 'gefallene_schwester': ((0, 1.47), (-.17, 1.35), (-.26, 1.13), (-.42, 1.02), (-.48, .99), (.17, 1.36), (.23, 1.13), (.28, 1.03), (.29, .97)),
 'zombie': ((0, 1.50), (-.20, 1.42), (-.33, 1.13), (-.42, .92), (-.46, .84), (.22, 1.40), (.39, 1.10), (.46, .78), (.49, .71)),
 'nachtvogt': ((0, 1.62), (-.25, 1.50), (-.35, 1.28), (-.33, 1.08), (-.35, .98), (.20, 1.50), (.30, 1.24), (.43, 1.08), (.48, 1.03)),
 'widukind': ((0, 1.56), (-.24, 1.43), (-.31, 1.14), (-.41, .98), (-.44, .93), (.24, 1.43), (.34, 1.15), (.42, 1.0), (.46, .93)),
 'kopfloser': ((.02, 1.48), (-.25, 1.33), (-.31, 1.12), (-.38, .90), (-.37, .79), (.30, 1.33), (.42, 1.13), (.49, .90), (.51, .79)),
 'ertrunkener': ((.02, 1.50), (-.15, 1.40), (-.24, 1.15), (-.42, 1.0), (-.50, .98), (.26, 1.38), (.33, 1.10), (.46, 1.05), (.53, 1.09)),
 'buechsenschuetze': ((0, 1.53),), 'spiessknecht': ((0, 1.55),),
 'moench': ((0, 1.5), (-0.2, 1.38), (-0.35, 1.13), (-0.48, 0.97), (-0.54, 0.91), (0.2, 1.38), (0.35, 1.13), (0.48, 0.97), (0.54, 0.91)),
 'priester': ((0, 1.55), (-0.22, 1.42), (-0.34, 1.22), (-0.45, 1.1), (-0.49, 1.08), (0.22, 1.42), (0.34, 1.22), (0.45, 1.1), (0.49, 1.08)),
 'kleriker': ((0, 1.54), (-0.24, 1.42), (-0.33, 1.19), (-0.44, 1.02), (-0.49, 0.96), (0.26, 1.42), (0.35, 1.19), (0.46, 1.02), (0.51, 0.96)),
 'heideschwester': ((0, 1.45), (-0.17, 1.33), (-0.29, 1.08), (-0.4, 0.93), (-0.42, 0.9), (0.17, 1.33), (0.29, 1.08), (0.4, 0.93), (0.42, 0.9)),
 'grabbruder': ((0, 1.55), (-0.2, 1.42), (-0.28, 1.2), (-0.4, 1.0), (-0.45, 0.96), (0.22, 1.42), (0.3, 1.2), (0.42, 1.0), (0.47, 0.96)),
 'grossmeister': ((0, 1.6), (-0.26, 1.46), (-0.35, 1.22), (-0.53, 1.02), (-0.58, 0.97), (0.26, 1.46), (0.35, 1.22), (0.53, 1.02), (0.58, 0.97)),
 'grabritter': ((0, 1.53), (-0.22, 1.42), (-0.37, 1.16), (-0.52, 0.93), (-0.58, 0.9), (0.2, 1.42), (0.32, 1.16), (0.5, 0.94), (0.57, 0.86)),
 'druide': ((0, 1.52), (-0.25, 1.38), (-0.38, 1.1), (-0.55, 0.85), (-0.6, 0.78), (0.25, 1.38), (0.38, 1.1), (0.56, 0.82), (0.62, 0.74)),
 'rattenfaenger': ((0, 1.51), (-0.19, 1.36), (-0.33, 1.19), (-0.47, 1.4), (-0.5, 1.5), (0.2, 1.36), (0.34, 1.2), (0.47, 1.42), (0.51, 1.5)),
 'erbin': ((0, 1.46), (-0.17, 1.33), (-0.28, 1.13), (-0.43, 0.92), (-0.48, 0.88), (0.2, 1.33), (0.33, 1.13), (0.48, 0.93), (0.55, 0.88)),
 'heidekoenigin': ((0, 1.6), (-0.23, 1.47), (-0.36, 1.2), (-0.51, 1.01), (-0.55, 0.95), (0.23, 1.47), (0.36, 1.2), (0.51, 1.01), (0.55, 0.95)),
 'brockenhexe': ((0, 1.58), (-0.21, 1.45), (-0.36, 1.17), (-0.51, 0.94), (-0.57, 0.89), (0.21, 1.45), (0.37, 1.17), (0.5, 0.93), (0.55, 0.88)),
 'wode': ((0, 1.58), (-0.27, 1.45), (-0.38, 1.15), (-0.48, 0.9), (-0.53, 0.82), (0.27, 1.45), (0.4, 1.15), (0.5, 0.89), (0.56, 0.82)),
 'zwergenkoenig': ((0, 1.45), (-0.4, 1.22), (-0.47, 1.0), (-0.62, 0.7), (-0.66, 0.58), (0.4, 1.22), (0.47, 1.0), (0.62, 0.7), (0.66, 0.58)),
 'sachsenkrieger': ((0, 1.57), (-0.27, 1.45), (-0.41, 1.17), (-0.56, 0.93), (-0.6, 0.86), (0.25, 1.45), (0.39, 1.17), (0.54, 0.92), (0.58, 0.85)),
 'hackelberg': ((0, 1.53), (-0.23, 1.4), (-0.34, 1.16), (-0.46, 1.0), (-0.51, 0.94), (0.25, 1.4), (0.37, 1.16), (0.47, 1.02), (0.53, 0.95)),
 'lutki': ((0, 1.22), (-0.33, 1.08), (-0.46, 0.9), (-0.57, 0.76), (-0.62, 0.67), (0.3, 1.08), (0.44, 0.88), (0.54, 0.75), (0.58, 0.68)),
 'wassermann': ((0, 1.45), (-0.3, 1.33), (-0.43, 1.1), (-0.61, 0.76), (-0.66, 0.66), (0.3, 1.33), (0.43, 1.1), (0.61, 0.76), (0.66, 0.66)),
 'rusalka': ((0, 1.5), (-0.17, 1.37), (-0.26, 1.13), (-0.41, 0.9), (-0.47, 0.84), (0.17, 1.37), (0.26, 1.13), (0.41, 0.9), (0.47, 0.84)),
 'mittagsfrau': ((0, 1.5), (-0.17, 1.4), (-0.32, 1.07), (-0.47, 0.87), (-0.51, 0.82), (0.14, 1.4), (0.28, 1.06), (0.42, 0.83), (0.45, 0.77)),
 'wattjungfrau': ((0, 1.48), (-0.17, 1.36), (-0.27, 1.15), (-0.39, 0.98), (-0.45, 0.91), (0.17, 1.36), (0.26, 1.15), (0.42, 0.94), (0.47, 0.88)),
 'klabautermann': ((0, 1.25), (-0.32, 1.17), (-0.5, 0.92), (-0.6, 0.7), (-0.64, 0.62), (0.3, 1.17), (0.46, 0.9), (0.56, 0.66), (0.58, 0.58)),
 'blanker_hans': ((0, 1.5), (-0.34, 1.33), (-0.47, 1.04), (-0.59, 0.76), (-0.63, 0.68), (0.34, 1.33), (0.46, 1.04), (0.6, 0.74), (0.65, 0.66)),
 'hexe': ((0, 1.46), (-0.185, 1.39), (-0.28, 1.17), (-0.34, 1.02), (-0.39, 0.98), (0.19, 1.39), (0.3, 1.18), (0.39, 1.02), (0.44, 0.985)),
 'ratsherr': ((0.06, 1.46), (-0.25, 1.33), (-0.38, 1.06), (-0.45, 0.86), (-0.47, 0.7), (0.34, 1.33), (0.46, 1.06), (0.53, 0.84), (0.54, 0.68)),
 'fleischriese': ((0, 1.6), (-0.4, 1.42), (-0.5, 1.08), (-0.58, 0.78), (-0.6, 0.62), (0.36, 1.42), (0.48, 1.1), (0.55, 0.82), (0.56, 0.64)),
 'musketier': ((0, 1.52), (-0.2, 1.42), (-0.32, 1.18), (-0.43, 1.04), (-0.5, 0.99), (0.2, 1.42), (0.3, 1.17), (0.42, 1.0), (0.48, 0.97)),
 'hexenjaeger': ((0, 1.62), (-0.22, 1.53), (-0.33, 1.28), (-0.46, 1.06), (-0.54, 0.95), (0.22, 1.53), (0.35, 1.27), (0.48, 1.05), (0.55, 0.95)),
 'praedikant': ((0, 1.55), (-0.24, 1.42), (-0.36, 1.2), (-0.5, 1.0), (-0.56, 0.94), (0.24, 1.42), (0.36, 1.18), (0.5, 1.0), (0.56, 0.93)),
 'hexenrichter': ((0, 1.6), (-0.25, 1.42), (-0.33, 1.2), (-0.37, 1.06), (-0.38, 0.93), (0.27, 1.42), (0.34, 1.2), (0.38, 1.06), (0.39, 0.93)),
 'galgenmann': ((-0.05, 1.52), (-0.22, 1.44), (-0.38, 1.07), (-0.45, 0.84), (-0.46, 0.68), (0.24, 1.44), (0.38, 1.07), (0.5, 0.85), (0.55, 0.7)),
 'pestarzt': ((-0.02, 1.58), (-0.25, 1.42), (-0.36, 1.18), (-0.41, 1.03), (-0.42, 0.93), (0.22, 1.42), (0.32, 1.2), (0.36, 1.03), (0.37, 0.93)),
 'kommandant': ((-0.02, 1.52), (-0.3, 1.38), (-0.43, 1.12), (-0.49, 0.95), (-0.49, 0.84), (0.26, 1.38), (0.41, 1.12), (0.47, 0.95), (0.46, 0.84)),
 'kuerassier': ((-0.03, 1.46), (-0.24, 1.3), (-0.38, 1.1), (-0.5, 0.9), (-0.55, 0.8), (0.17, 1.3), (0.3, 1.12), (0.43, 0.9), (0.5, 0.79)),
 'marodeur': ((-0.04, 1.5), (-0.25, 1.42), (-0.38, 1.1), (-0.47, 0.9), (-0.53, 0.74), (0.24, 1.4), (0.42, 1.1), (0.51, 0.86), (0.52, 0.72)),
 'grenadier': ((0.01, 1.56), (-0.23, 1.43), (-0.34, 1.18), (-0.4, 1.02), (-0.42, 0.91), (0.25, 1.43), (0.37, 1.18), (0.43, 1.02), (0.44, 0.91)),
 'mineur': ((-0.03, 1.24), (-0.28, 1.15), (-0.47, 0.98), (-0.5, 0.78), (-0.52, 0.66), (0.3, 1.18), (0.44, 1.02), (0.56, 0.8), (0.6, 0.65)),
 'nachzehrer': ((0, 1.42),), 'grabdruidin': ((0, 1.48),), 'seuchenvogt': ((0, 1.46),), 'moorleiche': ((0, 1.44),)}
def leib(f, name, **k): return koerper(f, os.path.join(M, f'{name}.glb'), punkte={**dict(zip(['neck'] + [a + s for s in 'RL' for a in ('shoulder', 'elbow', 'wrist', 'hand')], ARM.get(name, ()))), **k.pop('punkte', {})}, **k)

def dummy(f): f.clay('Wurzel', pouch(), LEDER, .5, k=.01, t=f.J['hip'] + V(0, .05, .1)); return f      # the baker wants at least one part from the kit
def wings(f, name, at, k, raise_=0, back=0, tilt=0, tris=3., bild='fluegel'):
    """Pair of painted wings; at = root of the left one, raise_ = degrees upwards, back = swept back, tilt = top leaning back."""
    R = rot(-tilt, 0, 0) @ rot(0, 0, back) @ rot(0, -raise_, 0)
    for s, x in (('R', -1), ('L', 1)): beilage(f, name + s, os.path.join(M, bild + '.glb'), np.diag([x, 1, 1]) @ R, k, np.array(at) * (x, 1, 1), tris)

G = lambda at, axis=UP, **k: dict(at=at, axis=axis, **k)      # fist around a shaft
O = lambda at, d, palm: dict(at=at, dir=d, palm=palm)            # open hand
FUSS, ROCK = ((-.15, .05, -14), (.14, -.10, 6)), ((-.11, .03, -8), (.11, -.06, 6))
AB, AUS = ((-1, .5, -.5), (1, .5, -.5)), ((-1, .3, -.6), (1, .3, -.6))
HUEFTE = G((.25, -.21, 1.04), D(.5, 0, 1)); ZIEL = D(-.10, -.55, .83)
def fertig(f, k=1.): return (f if f.parts else dummy(f)).scale_all(k)
def ding(f, name, clay, mat, tris, R, t, **k): f.clay(name, clay, mat, tris, R=R, t=t, **k); return f
def held(f, name, clay, mat, tris=2., hand='R', axis=UP, x=(1, .35, 0), off=(0, 0, 0)): return ding(f, name, clay, mat, tris, frame(axis) if x is None else frame(axis, x), f.J['hand' + hand] + V(*off))
def schwenk(f, name, clay, mat, tris=2.2, hand='L', off=-.020): f.J['laterne'] = f.J['hand' + hand] + V(0, 0, -.012); return ding(f, name, clay, mat, tris, np.eye(3), f.J['hand' + hand] + V(0, 0, off))
def bow_pose(aim, o, reach): X = np.cross((0, 0, 1), aim); X /= np.linalg.norm(X); return np.stack([X, -np.cross(aim, X), aim], 1), o + aim * reach
BLATT = (.42, .74, .10, (.62, .95, .42)); SILBER = (.62, 1., .16, (.95, .98, 1)); FEUER = (.95, 1., .45, (1.05, .66, .20)); ROT = (.50, .80, .10, (1, .34, .28)); BUCH = (.42, .72, .10, (1, .40, .32)); GRUEN = (.55, .95, .15, (.45, 1, .70))

# ---- towns ----
def bauer():
    f = Fig('bauer'); leib(f, 'bauer', H=1.86, hand=.14, saum=.74, hands=(G((-.38, -.30, 1.12)), None), chest=(3, 0, -6), head=(-4, 0, 6), feet=FUSS); return held(f, 'Gabel', pitchfork(), HOLZ, 1.8)
def stadtwache():
    f = Fig('stadtwache'); leib(f, 'stadtwache', H=1.90, hand=.14, saum=.62, hands=(G((-.38, -.29, 1.16)), HUEFTE), poles=((-1, .6, -.5), (1, .5, -.2)), chest=(1, 0, -5), feet=FUSS); return held(f, 'Hellebarde', halberd(), 'iron', 2.4, x=(-.25, 1, 0))
def armbrust():
    f = Fig('armbrust'); aim = D(.03, -1, -.06); o = V(-.05, -.30, 1.20); R, l = bow_pose(aim, o, .20); J = leib(f, 'armbrust', H=1.88, hand=.14, saum=.84, hands=(G(o + V(0, .05, -.03), D(0, .55, .85)), G(l + V(0, 0, -.02), aim)), poles=((-1, .5, -.4), (.8, .2, -.7)), chest=(4, 0, -16), head=(-2, 0, 14), feet=((-.17, .10, -20), (.14, -.14, 4)))
    ding(f, 'Armbrust', crossbow(), 'wood', 4., R, o); C = rot(4, 0, -16); return ding(f, 'Pavese', pavise(), 'wood', 3.4, C @ rot(-6, 0, 180), J['hip'] + V(0, 0, .22) + C @ V(0, .29, .05))
def ritter():
    from units_myth import heater
    f = Fig('ritter'); J = leib(f, 'ritter', H=1.92, hand=.14, saum=.62, hands=(G((-.38, -.33, 1.12), ZIEL), G((.33, -.33, 1.12), (0, .1, 1))), poles=AB, chest=(3, 0, -8), feet=((-.17, .07, -14), (.16, -.12, 8))); held(f, 'Schwert', sword(.78, .030, .11, .100, 0), SILBER, 2.4, axis=ZIEL, x=(1, 0, 0)); return fertig(ding(f, 'Schild', heater(cross=False), 'wood', 3.2, rot(5, 0, 16), J['handL'] + V(.03, -.09, 0)), 1.02)
def buechsenschuetze():
    f = Fig('buechsenschuetze'); aim = D(.04, -1, -.03); o = V(-.09, -.30, 1.28); R, l = bow_pose(aim, o, .24); leib(f, 'buechsenschuetze', H=1.86, hand=.14, saum=.80, hands=(G(o + V(0, .01, -.01), aim), G(l + V(0, 0, -.01), aim)), poles=((-1, .5, -.3), (.8, .2, -.7)), chest=(3, 0, -20), head=(0, 0, 18), feet=((-.17, .10, -20), (.13, -.13, 4))); return ding(f, 'Buechse', gonne(), 'iron', 3.4, R, o)
def spiessknecht():
    f = Fig('spiessknecht'); leib(f, 'spiessknecht', H=1.92, hand=.14, saum=.78, hands=(G((-.38, -.29, 1.16)), HUEFTE), poles=((-1, .5, -.6), (1, .5, -.2)), chest=(-2, 0, -6), head=(-4, 0, 6), feet=((-.17, .04, -18), (.16, -.12, 8))); return held(f, 'Pike', pike(), HOLZ, 1.6)
# ---- clergy ----
def moench():
    f = Fig('moench'); leib(f, 'moench', H=1.76, hand=.16, saum=.15, hands=(G((-.36, -.40, 1.18), D(-.1, 1, .05)), O((.34, -.38, 1.16), (.1, -.8, .5), (-.4, .1, 1))), poles=AB, chest=(2, 0, 0), head=(0, 0, -4), feet=ROCK); return schwenk(f, 'Laterne', lantern(), 'gold', 2.2, 'R')
def priester():
    f = Fig('priester'); J = leib(f, 'priester', H=1.82, hand=.14, saum=.08, hands=(G((-.33, -.36, 1.50), D(-.05, -.08, 1)), G((.20, -.33, 1.12), D(1, 0, .25))), poles=((-1, .5, -.5), (1, .4, -.5)), head=(-8, 0, -4), feet=ROCK); held(f, 'Kreuz', cross(), 'gold', 2.2, axis=D(-.05, -.08, 1), x=(1, .1, 0)); return ding(f, 'Buch', book(), BUCH, 1.8, rot(-20, 0, 14), J['handL'] + V(-.03, -.055, .07))
def kleriker():
    f = Fig('kleriker'); leib(f, 'kleriker', H=1.84, hand=.14, saum=.30, hands=(G((-.35, -.40, 1.30), D(-.1, 1, .05)), G((.38, -.28, 1.14), D(.03, -.05, 1))), poles=AB, head=(-2, 0, -4), feet=ROCK); schwenk(f, 'Rauchfass', censer(), 'gold', 2.6, 'R', -.012); return ding(f, 'StabL', staff(kind='kreuz'), 'gold', 2.2, frame(D(.03, -.05, 1)), f.J['handL'])
def heideschwester():
    f = Fig('heideschwester'); J = leib(f, 'heideschwester', H=1.72, hand=.14, saum=.08, hands=(G((-.22, -.38, 1.16), D(-.1, -.1, 1)), G((.30, -.26, 1.00), D(.2, 1, .1))), poles=((-1, .5, -.5), (1, .6, -.5)), head=(3, 0, -6), feet=ROCK); held(f, 'Flasche', bottle(), GRUEN, 1.2, axis=D(-.1, -.1, 1), off=(0, 0, .055)); return ding(f, 'Korb', basket(), 'wood', 3.6, rot(0, 0, 70), J['wristL'] + V(0, .02, -.005))
def grabbruder():
    f = Fig('grabbruder'); leib(f, 'grabbruder', H=1.84, hand=.14, saum=.30, hands=(G((-.38, -.29, 1.10)), G((.34, -.40, 1.22), D(.1, 1, .05))), poles=((-1, .6, -.5), (.9, .5, -.6)), chest=(3, 0, 0), feet=ROCK); held(f, 'Spaten', spade(-.80, .50), 'iron', 2.4, x=(1, .3, 0)); return schwenk(f, 'Laterne', lantern(), 'iron', 2.4)
def grossmeister():
    f = Fig('grossmeister'); ax = D(-.05, -.16, 1); J = leib(f, 'grossmeister', H=1.88, hand=.14, saum=.13, hands=(G((-.40, -.32, 1.06), ax), G((.24, -.34, 1.12), D(1, 0, .25))), poles=((-1, .6, -.4), (1, .4, -.5)), chest=(1, 0, -5), head=(-3, 0, 2), feet=FUSS); held(f, 'Schwert', sword(1.10, .034, .20, .125, 0, seed=5), SILBER, 2.8, axis=ax, x=(1, 0, 0)); return fertig(ding(f, 'Buch', book(.095, .13, .036), BUCH, 2.6, rot(-20, 0, 14), J['handL'] + V(-.03, -.065, .08)), 1.10)
def seraph():
    f = Fig('seraph'); J = leib(f, 'seraph', H=2.02, saum=.10, hands=(O((-.42, -.32, 1.14), (-.35, -.8, .15), (.1, -.5, 1)), O((.42, -.32, 1.14), (.35, -.8, .15), (-.1, -.5, 1))), poles=AUS, feet=((-.12, .02, -8), (.12, -.05, 8)))
    c = J['shoulderL']; wings(f, 'Fluegel', (.07, c[1] + .13, c[2] - .10), 1.42, 24, 14, 6, 3.4); wings(f, 'Kopffluegel', (.06, c[1] + .15, c[2] + .0), .95, 62, 16, 8, 2.); wings(f, 'Fussfluegel', (.07, c[1] + .15, c[2] - .30), 1.05, -30, 18, 0, 2.)
    for s, x in (('R', -1), ('L', 1)): f.J['fluegel' + s] = np.array([x * .07, c[1] + .13, c[2] - .10])
    return fertig(f, 1.30)
def cherub():
    f = Fig('cherub'); ax = D(-.20, -.10, 1); J = leib(f, 'cherub', H=2.00, saum=.10, hands=(G((-.40, -.32, 1.24), ax), O((.36, -.40, 1.26), (.2, -.7, .8), (-.2, -.8, .5))), poles=((-1, .5, -.4), (1, .3, -.6)), feet=((-.12, .02, -8), (.12, -.05, 8)))
    held(f, 'Schwert', sword(.80, .030, .11, .10, 0, seed=88), 'gold', 2.2, axis=ax, x=(0, 1, 0)); R = frame(ax, (0, 1, 0)); f.clay('SchwertFlamme', flames([J['handR'] + R @ V(x * .02, 0, z) for z in np.linspace(.14, .74, 9) for x in S2], .16, .022, 88, (-.1, .1, 1), .0026), FEUER, 2.6)
    c = J['shoulderL']; wings(f, 'Fluegel', (.07, c[1] + .13, c[2] - .06), 1.36, 34, 14, 6, 3.4, 'fluegel_cherub'); wings(f, 'Unterfluegel', (.07, c[1] + .15, c[2] - .26), 1.18, -14, 18, 0, 2.6, 'fluegel_cherub')
    for s, x in (('R', -1), ('L', 1)): f.J['fluegel' + s] = np.array([x * .07, c[1] + .13, c[2] - .10])
    return fertig(f, 1.16)
# ---- corpses ----
def ghul():
    f = Fig('ghul'); leib(f, 'ghul', H=1.78, saum=.0, hands=(O((-.40, -.46, 1.02), (.15, -.75, -.45), (.3, -.3, -1)), O((.42, -.44, .92), (-.1, -.7, -.65), (-.3, -.2, -1))), poles=((-1, .5, .1), (1, .5, .1)), chest=(26, 0, -8), head=(-24, 0, 6), feet=((-.19, .10, -18), (.17, -.16, 8))); return fertig(f, 1.)
def zombie():
    f = Fig('zombie'); leib(f, 'zombie', H=1.80, saum=.80, hands=(O((-.28, -.50, 1.24), (.1, -1, .05), (.2, 0, -1)), O((.31, -.42, 1.04), (-.1, -1, -.25), (-.2, 0, -1))), poles=((-1, .3, -.6), (1, .3, -.6)), chest=(9, 5, -8), head=(-10, 0, 8), feet=((-.17, .10, -20), (.16, -.14, 12))); return fertig(f)
def geist():
    f = Fig('geist'); leib(f, 'geist', H=1.92, beine=False, hands=(O((-.28, -.52, 1.36), (.0, -1, .15), (.2, 0, -1)), O((.30, -.48, 1.24), (.05, -1, -.05), (-.2, 0, -1))), poles=((-1, .2, -.6), (1, .2, -.6)), chest=(8, 0, 0), head=(-8, 0, 5)); return fertig(f, 1.04)
def nachzehrer():
    f = Fig('nachzehrer'); leib(f, 'nachzehrer', H=1.78, saum=.26, hands=(O((-.20, -.42, 1.28), (.35, -.7, .5), (.3, .6, -.6)), O((.40, -.38, 1.04), (-.1, -1, -.2), (-.3, 0, -1))), poles=((-1, .2, -.6), (1, .4, -.4)), chest=(13, 0, -8), head=(-8, 0, 4), feet=((-.13, .08, -14), (.13, -.10, 8))); return fertig(f)
def moorleiche():
    f = Fig('moorleiche'); leib(f, 'moorleiche', H=1.80, saum=.70, hands=(O((-.42, -.24, .92), (0, -.3, -1), (.8, 0, -.3)), O((.40, -.38, 1.04), (0, -.9, -.4), (-.3, 0, -1))), poles=((-1, .5, -.1), (1, .4, -.4)), chest=(9, 0, -6), head=(-2, 8, 4), feet=((-.18, .08, -18), (.17, -.12, 10))); return fertig(f, 1.12)
def wasserleiche():
    f = Fig('wasserleiche'); leib(f, 'wasserleiche', H=1.82, arm_r=.17, saum=.0, hands=(O((-.48, -.20, .96), (-.1, -.3, -1), (.8, 0, -.3)), O((.46, -.38, 1.02), (0, -.8, -.6), (-.4, 0, -1))), poles=((-1, .4, -.2), (1, .4, -.3)), chest=(5, 0, -4), head=(0, -6, 4), feet=((-.19, .06, -18), (.18, -.10, 14))); return fertig(f, 1.04)
def gefallene_schwester():
    f = Fig('gefallene_schwester'); leib(f, 'gefallene_schwester', H=1.76, hand=.14, saum=.08, hands=(G((-.24, -.38, 1.20), D(-.1, -.2, 1)), G((.30, -.34, 1.12), D(.1, 1, .1))), poles=AB, chest=(5, 0, 0), head=(4, 5, -4), feet=ROCK); schwenk(f, 'Rosenkranz', rosary(), 'bone', 1.8, 'L', -.010); return held(f, 'Kerze', kerze(), 'light', 1., off=(0, 0, .02))
def kerze(h=.0016): s = Clay((-.03, -.03, -.09), (.03, .03, .20), h); s.cap((0, 0, -.07), (0, 0, .12), .014, .013, .002); s.ell((0, 0, .160), (.010, .010, .026)); s.cap((0, 0, .12), (0, 0, .14), .002, .002); return s
def grabdruidin():
    f = Fig('grabdruidin'); leib(f, 'grabdruidin', H=2.02, hand=.14, saum=.10, hals=.735, hands=(G((-.36, -.34, 1.12), D(-.2, -.3, 1)), G((.31, -.38, 1.16), D(.2, -.4, 1))), poles=AB, chest=(5, 0, -6), head=(-2, 0, -5), feet=ROCK); held(f, 'Sichel', sickle(), 'gold', 2., axis=D(-.2, -.3, 1), x=(.3, -1, 0)); return held(f, 'Kraeuter', herbs(.24, 18, 5), (.50, .80, .14, (.86, .72, .42)), 2.4, 'L', D(.2, -.4, 1))
def fleischriese():
    f = Fig('fleischriese'); leib(f, 'fleischriese', H=1.80, frei=[(-.46, .44, .3, 1.04), (-.43, .37, 1.0, 1.20), (-.36, .32, 1.1, 1.4)], arm_r=.24, hand=.20, saum=.52, hands=(O((-.62, -.28, .86), (.1, -.3, -1), (.8, .2, -.2)), O((.60, -.32, .92), (-.1, -.4, -1), (-.8, .2, -.2))), poles=((-1, .5, -.1), (1, .5, -.1)), chest=(6, 0, -4), head=(-4, 0, 4)); return fertig(f, 1.45)
def nachtvogt():
    f = Fig('nachtvogt'); ax = D(-.06, -.10, -1); q = V(-.32, -.33, 1.10); leib(f, 'nachtvogt', H=2.04, hand=.14, saum=.56, hands=(G(q, ax), G((.34, -.24, 1.02), D(.4, 0, 1))), poles=((-1, .5, -.4), (1, .5, -.3)), chest=(3, 0, -5), head=(1, 0, 4), feet=((-.16, .02, -14), (.16, -.02, 14))); return fertig(ding(f, 'Richtschwert', sword(1.00, .042, .24, .115, 0, seed=8), SILBER, 2.8, frame(ax, (1, 0, 0)), q), 1.06)
def seuchenvogt():
    f = Fig('seuchenvogt'); ax = D(-.16, .60, .80); leib(f, 'seuchenvogt', H=1.86, hand=.14, saum=.28, hands=(G((-.32, -.30, 1.16), ax), G((.38, -.40, 1.18), D(.1, 1, .1))), poles=((-1, .1, -.6), (.9, .5, -.6)), chest=(7, 0, -4), head=(-2, 0, 4), feet=((-.15, .06, -14), (.14, -.10, 8))); held(f, 'Spaten', spade(-.30, .95), 'iron', 2.4, axis=-ax, x=(1, .3, 0)); return schwenk(f, 'Glocke', bell(), 'gold', 2., 'L', -.012)
def widukind():
    f = Fig('widukind'); J = leib(f, 'widukind', H=1.90, hand=.14, saum=.24, hands=(G((-.38, -.34, 1.13), ZIEL), G((.36, -.34, 1.12), (0, .15, 1))), poles=AB, chest=(2, 0, -8), head=(-3, 0, 4), feet=FUSS); held(f, 'Sax', seax(.52), SILBER, 1.8, axis=ZIEL, x=(0, -1, 0)); return fertig(ding(f, 'Schild', round_shield(.29, seed=9), ROT, 3., rot(6, 0, 20), J['handL'] + V(.045, -.085, 0)), 1.10)
def ratsherr():
    f = Fig('ratsherr'); leib(f, 'ratsherr', frei=[(-.36, -.15, .1, .80), (-.39, -.30, .1, .60)], H=1.84, arm_r=.15, saum=.08, hands=(O((-.36, -.42, 1.22), (.05, -.9, .3), (.2, -.2, -1)), O((.38, -.32, 1.06), (.1, -.8, -.3), (-.4, 0, -1))), poles=((-1, .4, -.5), (1, .4, -.6)), chest=(0, 0, -6), head=(-2, 0, 4), feet=ROCK); return fertig(f, 1.06)
def kopfloser():
    from parts import skull_clay
    from relics import axe
    f = Fig('kopfloser'); ax = D(-.12, -.30, 1); J = leib(f, 'kopfloser', H=1.56, frei=[(-.31, -.1, .4, .92)], hals=.965, huefte=.60, knie=.33, saum=.0, hands=(G((-.40, -.30, 1.14), ax), O((.36, -.30, 1.02), (-.35, -.9, .1), (-.6, .3, .8))), poles=((-1, .5, -.5), (1, .5, -.1)), chest=(-2, 0, -8), feet=FUSS); held(f, 'Axt', axe(), 'iron', 2.6, axis=ax, x=(-.2, 1, 0)); f.put('Schaedel', canon('schaedel_3_10', lambda: skull_clay(.13, .1, 3)), 'bone', rot(-6, 0, 14), .0105, J['handL'] + V(-.045, -.03, .125), 3.2); return fertig(f, 1.07)
def ertrunkener():
    from units_dead import boathook
    f = Fig('ertrunkener'); ax = D(-.08, -.10, 1); leib(f, 'ertrunkener', H=1.82, frei=[(.15, .36, .8, 1.07)], hand=.16, saum=.0, hands=(G((-.38, -.32, 1.12), ax), O((.40, -.30, .98), (0, -.6, -.8), (-.5, 0, -.8))), poles=AB, chest=(6, 0, -8), head=(-2, -5, 6), feet=((-.17, .08, -18), (.16, -.12, 10))); return held(f, 'Haken', boathook(), HOLZ, 2., axis=ax, x=(.4, 1, 0))
# ---- witches ----
def hexe():
    f = Fig('hexe'); leib(f, 'hexe', H=1.80, frei=[(-.24, .0, .5, 1.1), (.0, .29, .5, 1.1)], hand=.14, saum=.12, hands=(G((-.40, -.30, 1.10)), G((.34, -.34, 1.10), D(.25, -.35, 1))), poles=((-1, .6, -.5), (.9, .6, -.5)), chest=(4, 0, -5), head=(-2, 0, -5), feet=ROCK); held(f, 'Stab', staff(), HOLZ, 2.4, x=None); return held(f, 'Kraeuter', herbs(), KRAUT, 2.2, 'L', D(.25, -.35, 1), None)
def druide():
    f = Fig('druide'); leib(f, 'druide', H=1.86, hand=.15, saum=.17, hands=(G((-.39, -.29, 1.14)), O((.38, -.36, 1.16), (.1, -.8, .5), (-.1, -.3, 1))), poles=((-1, .6, -.5), (1, .5, -.6)), chest=(4, 0, -4), feet=ROCK); return fertig(held(f, 'Stab', staff(seed=9), HOLZ, 2.4, x=None), 1.03)
def druidin():
    from units_myth import amulet
    f = Fig('druidin'); leib(f, 'druidin', H=2.00, hand=.14, saum=.10, hals=.75, hands=(G((-.36, -.34, 1.14), D(-.2, -.3, 1)), G((.31, -.40, 1.20), D(.1, 1, .1))), poles=AB, chest=(1, 0, -6), head=(-3, 0, -5), feet=ROCK); held(f, 'Sichel', sickle(), 'gold', 2., axis=D(-.2, -.3, 1), x=(.3, -1, 0)); return fertig(schwenk(f, 'Amulett', amulet(), 'gold', 1.6, 'L', -.010), 1.03)
def rattenfaenger():
    from relics import flute
    from beasts import rat
    f = Fig('rattenfaenger'); m = V(-.01, -.20, 1.50); d = D(-.30, -.72, -.60); a, b = m + d * .20, m + d * .34; leib(f, 'rattenfaenger', H=2.02, hand=.14, saum=.80, hals=.745, hands=(G(b, d), G(a, d)), poles=((-1, .3, -.6), (1, .0, -.7)), chest=(-2, 0, -8), head=(2, 0, -6), feet=((-.15, .06, -18), (.13, -.13, 10)))
    ding(f, 'Floete', flute(.60), HOLZ, 1.8, frame(d, (0, 0, 1)), m + d * .06); [f.clay('Tier' + str(i), rat(), 'fur', 1.5, R=rot(0, 0, w), t=(x, y, 0)) for i, (x, y, w) in enumerate(((-.40, -.34, 24), (.34, -.42, -30), (.44, -.02, 60)))]; return fertig(f, 1.03)
def erbin():
    f = Fig('erbin'); leib(f, 'erbin', H=1.72, saum=.28, hands=(O((-.36, -.34, 1.36), (-.15, -.5, 1), (.2, -1, -.2)), O((.30, -.38, 1.20), (.1, -.7, .7), (-.2, -.8, .5))), poles=((-1, .4, -.5), (1, .4, -.6)), chest=(-3, 0, 4), head=(-8, 0, -4), feet=ROCK); return fertig(f)
def heidekoenigin():
    f = Fig('heidekoenigin'); leib(f, 'heidekoenigin', H=2.02, saum=.03, hals=.745, hands=(O((-.40, -.38, 1.38), (-.1, -.5, 1), (.1, -1, -.3)), O((.44, -.26, .98), (.2, -.6, -.6), (-.2, -.4, -1))), poles=((-1, .4, -.5), (1, .5, -.4)), chest=(-2, 0, 2), head=(-4, 0, 3), feet=ROCK); return fertig(f, 1.22)
def brockenhexe():
    from units_myth import twisted_staff
    f = Fig('brockenhexe'); leib(f, 'brockenhexe', H=2.10, hand=.15, saum=.08, hals=.715, hands=(G((-.41, -.31, 1.18)), G((.42, -.38, 1.30), D(.1, -.5, 1))), poles=((-1, .6, -.5), (1, .5, -.4)), chest=(0, 0, -6), head=(-2, 0, -4), feet=ROCK); return fertig(held(f, 'Stab', twisted_staff(), DUNKEL, 2.8, x=None), 1.20)
def mittagsfrau():
    f = Fig('mittagsfrau'); leib(f, 'mittagsfrau', H=1.84, hand=.15, saum=.16, hands=(G((-.40, -.32, 1.26), D(-.2, -.5, 1)), O((.40, -.28, .98), (.1, -.5, -1), (-.6, 0, -.6))), poles=AB, chest=(4, 0, -6), head=(0, 0, -4), feet=ROCK); return fertig(held(f, 'Sichel', sickle(.21), SILBER, 2.6, axis=D(-.2, -.5, 1), x=(.2, -1, 0)), 1.08)
# ---- heath, hunt ----
def moorgeist():
    f = Fig('moorgeist'); leib(f, 'moorgeist', H=1.80, arm_r=.22, hands=(O((-.62, -.40, .80), (0, -.6, -.8), (.6, 0, -.6)), O((.60, -.30, .72), (0, -.4, -1), (-.8, 0, -.3))), poles=((-1, .4, -.2), (1, .4, -.2)), chest=(5, 0, 0)); return fertig(f, 1.28)
def wode():
    from relics import spear, raven
    f = Fig('wode'); J = leib(f, 'wode', H=1.94, hand=.14, saum=.19, hands=(G((-.40, -.30, 1.20)), HUEFTE), poles=((-1, .6, -.5), (1, .5, -.2)), chest=(-1, 0, -8), head=(-1, 0, 6), feet=FUSS); held(f, 'Speer', spear(-1.18, 1.0, .36), SILBER, 2.4, x=None); return fertig(ding(f, 'Rabe', raven(), 'dark', 2., rot(0, 0, -20), J['shoulderL'] + V(.04, .02, .13)), 1.28)
def zwergenkoenig():
    from relics import warhammer
    f = Fig('zwergenkoenig'); ax = D(-.45, -.12, .87); m = V(.0, -.40, .92); J = leib(f, 'zwergenkoenig', H=1.80, arm_r=.18, hand=.17, saum=.42, huefte=.36, knie=.20, hands=(G(m + ax * .13, ax), G(m - ax * .16, ax)), poles=((-1, .2, -.5), (1, .2, -.5)), chest=(2, 0, 0)); return fertig(ding(f, 'Hammer', warhammer(), 'iron', 3., frame(ax, (0, -1, 0)), (J['handR'] + J['handL']) / 2), .84)
def sachsenkrieger():
    f = Fig('sachsenkrieger'); J = leib(f, 'sachsenkrieger', H=1.86, hand=.14, saum=.78, hands=(G((-.38, -.34, 1.13), ZIEL), G((.35, -.35, 1.13), (0, .15, 1))), poles=AB, chest=(4, 0, -8), head=(-3, 0, 2), feet=FUSS); held(f, 'Sax', seax(.44), SILBER, 1.8, axis=ZIEL, x=(0, -1, 0)); return ding(f, 'Schild', round_shield(.29, seed=6, cracks=False), 'wood', 3., rot(6, 0, 20), J['handL'] + V(.045, -.085, 0))
def hackelberg():
    from relics import spear
    f = Fig('hackelberg'); leib(f, 'hackelberg', H=1.92, hand=.14, saum=.50, hands=(G((-.41, -.30, 1.18)), HUEFTE), poles=((-1, .6, -.5), (1, .5, -.2)), chest=(-2, 0, -6), head=(0, 0, 4), feet=FUSS); held(f, 'Speer', spear(-1.15, .90, .36), SILBER, 2.4, x=None)
    for i, (x, y, w) in enumerate(((-.52, -.36, 14), (.56, -.20, -18))): koerperhund(f, 'Tier' + str(i), .42, w, (x, y, 0))
    f.voxel = dict(Tier0=.008, Tier1=.008); f.mehr = 1.1; return fertig(f, 1.22)
def koerperhund(f, name, H, yaw, t):
    """A small stiff hound beside its master."""
    from koerper import read
    p, *_ = read(os.path.join(M, 'schwarzer_hund.glb')); k = H / np.ptp(p[:, 2]); R = rot(0, 0, yaw); beilage(f, name, os.path.join(M, 'schwarzer_hund.glb'), R, k, np.array(t) - (0, 0, p[:, 2].min() * k), 7.)
def irrlicht():
    f = Fig('irrlicht'); beilage(f, 'Leib', os.path.join(M, 'irrlicht.glb'), np.eye(3), 1.18, (0, 0, .98), 8.); f.J = dict(leib=V(0, 0, 1.0)); return ding(f, 'Kerze', pouch(), 'leather', .4, np.eye(3), V(0, .02, 1.), k=.01)
# ---- Spreewald, Wadden Sea ----
def lutki():
    from relics import spoon
    f = Fig('lutki'); leib(f, 'lutki', H=1.80, arm_r=.16, hand=.18, saum=.50, hals=.60, huefte=.33, knie=.20, hands=(G((-.44, -.36, .86), D(-.1, -.3, 1)), None), poles=AB, chest=(2, 0, -6), head=(-2, 0, 5)); return fertig(held(f, 'Keule', spoon(), HOLZ, 2., axis=D(-.1, -.3, 1)), .56)
def wassermann():
    f = Fig('wassermann'); leib(f, 'wassermann', H=1.80, arm_r=.15, frei=[(-.47, -.2, .3, .98), (.2, .47, .3, .98), (-.58, -.4, .3, .60), (.4, .58, .3, .60)], saum=.38, hands=(O((-.44, -.38, 1.06), (-.1, -.9, -.35), (.3, 0, -1)), O((.42, -.36, 1.14), (.1, -.9, .2), (-.2, 0, -1))), poles=AB, chest=(6, 0, -6), head=(-3, 0, 4), feet=((-.17, .06, -18), (.16, -.12, 14))); return fertig(f, 1.03)
def rusalka():
    f = Fig('rusalka'); leib(f, 'rusalka', H=1.74, saum=.17, hands=(O((-.38, -.38, 1.14), (-.2, -.8, .1), (0, -.2, 1)), O((.38, -.34, 1.08), (.2, -.8, -.1), (0, -.3, 1))), poles=((-1, .4, -.5), (1, .4, -.5)), chest=(2, 0, 2), head=(3, 0, 6), feet=ROCK); return fertig(f)
def schlangenkoenig():
    from koerper import read
    f = Fig('schlangenkoenig'); path = os.path.join(M, 'schlangenkoenig.glb'); p, *_ = read(path); k = 1.85 / np.ptp(p[:, 2]); beilage(f, 'Hals', path, np.eye(3), k, (0, 0, -p[:, 2].min() * k), 9.); q = p * k; q[:, 2] -= q[:, 2].min(); s = q[np.abs(q[:, 2] - .85) < .05]; f.J = dict(leib=V(0, 0, .15), hals=V(s[:, 0].mean(), s[:, 1].mean(), .62)); return ding(f, 'Leib', pouch(), 'leather', .4, np.eye(3), V(0, .05, .2), k=.01)
def wattjungfrau():
    f = Fig('wattjungfrau'); leib(f, 'wattjungfrau', H=1.78, hand=.15, saum=.09, hands=(O((-.40, -.38, 1.12), (-.2, -.8, .1), (0, -.2, 1)), G((.36, -.38, 1.18), D(.1, 1, .05))), poles=((-1, .4, -.5), (1, .4, -.5)), chest=(3, 0, 2), head=(2, 0, 6), feet=ROCK); return fertig(schwenk(f, 'Laterne', lantern(), GRUEN, 2.4), 1.03)
def klabautermann():
    from units_myth import mallet
    f = Fig('klabautermann'); leib(f, 'klabautermann', H=1.80, arm_r=.16, hand=.17, saum=.0, hals=.66, huefte=.38, knie=.22, hands=(G((-.44, -.38, .98), D(-.1, -.3, 1)), O((.42, -.24, .66), (.1, -.4, -1), (-.8, .2, -.2))), poles=AB, chest=(2, 0, -6), head=(-2, 0, 4)); return fertig(held(f, 'Hammer', mallet(), HOLZ, 2.4, axis=D(-.1, -.3, 1), x=(0, -1, 0)), .64)
def blanker_hans():
    f = Fig('blanker_hans'); leib(f, 'blanker_hans', H=1.90, arm_r=.20, beine=False, hands=(O((-.46, -.24, 1.62), (.1, -.4, 1), (.4, -.6, -.4)), O((.58, -.40, 1.00), (.2, -.8, -.2), (-.3, 0, -1))), poles=((-1, .2, -.2), (1, .4, -.3)), chest=(2, 0, -4), head=(0, 0, 0)); return fertig(f, 1.50)
# ---- epoch 1571 ----
def musketier():
    f = Fig('musketier'); aim = D(.05, -1, .0); o = V(-.10, -.28, 1.27); R, l = bow_pose(aim, o, .34); leib(f, 'musketier', H=1.92, frei=[(-.27, .27, .5, 1.12)], hand=.14, saum=.0, hands=(G(o + V(0, .02, -.02), aim), G(l + V(0, 0, -.02), aim)), poles=((-1, .5, -.3), (.8, .2, -.7)), chest=(3, 0, -20), head=(0, 0, 18), feet=((-.17, .10, -20), (.13, -.13, 4))); return ding(f, 'Buechse', musket(), HOLZ, 3.4, R, o)
def hexenjaeger():
    f = Fig('hexenjaeger'); tx = D(.14, -.28, 1); leib(f, 'hexenjaeger', H=2.06, frei=[(-.29, .33, .4, 1.22)], hand=.14, saum=.36, hands=(G((-.39, -.32, 1.10), ZIEL), G((.36, -.38, 1.30), tx)), poles=AB, chest=(1, 0, -6), head=(-1, 0, 4), feet=FUSS); held(f, 'Schwert', sword(.82, .026, .12, .11, 1, seed=61), SILBER, 2., axis=ZIEL, x=(1, 0, 0)); ding(f, 'Fackel', torch(), DUNKEL, 1.4, frame(tx), f.J['handL'])
    p = f.J['handL'] + frame(tx) @ V(0, 0, .25); f.clay('FackelFlamme', flames([p, p + V(.015, 0, .01), p + V(-.015, .01, 0)], .26, .036, 7, (-.06, .12, 1), .0030), FEUER, 1.8); return fertig(f, 1.04)
def praedikant():
    f = Fig('praedikant'); J = leib(f, 'praedikant', H=1.80, arm_r=.15, hand=.14, saum=.13, hands=(G((-.34, -.36, 1.52), D(-.05, -.08, 1)), G((.22, -.36, 1.14), D(1, 0, .25))), poles=((-1, .5, -.5), (1, .4, -.5)), chest=(-3, 0, -4), head=(-6, 0, -2)); return fertig(ding(f, 'Buch', book(.095, .13, .034), DUNKEL, 2.2, rot(-20, 0, 14), J['handL'] + V(-.03, -.06, .08)), 1.02)
def hexenrichter():
    f = Fig('hexenrichter'); J = leib(f, 'hexenrichter', H=2.00, frei=[(-.31, .32, .1, 1.05), (-.25, .26, 1.0, 1.25)], hand=.14, saum=.10, hands=(G((-.42, -.32, 1.20)), G((.24, -.36, 1.16), D(1, 0, .25))), poles=((-1, .6, -.4), (1, .4, -.5)), chest=(1, 0, -5), head=(-2, 0, 3), feet=ROCK); held(f, 'Stab', staff(-1.16, .60, kind='kreuz'), 'gold', 2.4); return fertig(ding(f, 'Buch', book(.10, .14, .042), BUCH, 2.4, rot(-20, 0, 14), J['handL'] + V(-.03, -.07, .09)), 1.12)
def aschenhexe():
    f = Fig('aschenhexe'); J = leib(f, 'aschenhexe', H=1.86, frei=[(-.29, .24, .3, 1.12)], saum=.0, hands=(O((-.44, -.34, 1.02), (-.1, -.8, -.4), (.2, 0, -1)), O((.36, -.42, 1.30), (.1, -.8, .4), (-.1, -.2, 1))), poles=((-1, .4, -.4), (1, .4, -.5)), chest=(3, 0, -4), head=(-2, 4, 4), feet=((-.14, .06, -14), (.13, -.10, 8)))
    p = J['handL'] + V(.01, -.05, .06); f.clay('Nebel', flames([p + V(.03 * np.cos(a), .03 * np.sin(a), 0) for a in np.arange(5) * 1.257], .24, .030, 21, (0, .1, 1), .0030), FEUER, 2.4); return fertig(f, 1.02)
def galgenmann():
    f = Fig('galgenmann'); leib(f, 'galgenmann', H=1.86, frei=[(-.30, .31, .4, 1.0)], saum=.0, hands=(O((-.46, -.26, .94), (-.05, -.4, -1), (.8, 0, -.3)), O((.40, -.42, 1.10), (0, -1, -.1), (-.2, 0, -1))), poles=((-1, .4, -.2), (1, .3, -.5)), chest=(6, 0, -8), head=(0, 0, 0), feet=((-.17, .08, -20), (.15, -.14, 8))); return fertig(f, 1.04)
# ---- epoch 1671 ----
def lunte(f, p): f.clay('Glut', flames([p, p + V(.008, 0, .004)], .07, .012, 5, (0, 0, 1), .0022), FEUER, .8); return f
def grenadier():
    f = Fig('grenadier'); J = leib(f, 'grenadier', H=2.06, frei=[(-.34, .35, .4, 1.13)], hand=.14, saum=.50, hands=(G((-.40, -.26, 1.00), D(-.1, -.3, 1)), G((.44, -.10, 1.60), D(.1, .05, 1))), poles=((-1, .5, -.4), (1, .1, -.3)), chest=(-2, 0, 10), head=(0, 0, -8), feet=((-.17, -.12, -8), (.17, .12, 16))); p = J['handL'] + V(.01, -.01, .075); ding(f, 'Kugel', bomb(), DUNKEL, 1.6, rot(8, 0, 0), p); return fertig(lunte(f, p + V(.022, 0, .135)), 1.02)
def pestarzt():
    f = Fig('pestarzt'); leib(f, 'pestarzt', H=1.96, frei=[(-.33, .29, .2, 1.12)], hand=.14, saum=.10, hands=(G((-.40, -.32, 1.12)), O((.36, -.36, 1.24), (.1, -.9, .2), (-.2, -.2, -1))), poles=AB, chest=(5, 0, -4), head=(4, 0, -4), feet=ROCK); held(f, 'Stab', staff(-1.08, .55, kind='knorrig'), HOLZ, 2.2); return fertig(schwenk(f, 'Rauchfass', censer(), GOLD), 1.0)
def kommandant():
    f = Fig('kommandant'); leib(f, 'kommandant', H=1.98, frei=[(-.42, .38, .3, 1.0), (-.28, .27, .98, 1.25)], arm_r=.16, hand=.14, saum=.56, hands=(G((-.42, -.34, 1.12), ZIEL), HUEFTE), poles=((-1, .6, -.5), (1, .5, -.2)), chest=(0, 0, -6), head=(-1, 0, 4), feet=FUSS); return fertig(held(f, 'Schwert', sword(.90, .022, .12, .12, 0, seed=91), SILBER, 2., axis=ZIEL, x=(1, 0, 0)), 1.14)
def marodeur():
    ax = D(-.35, -.30, 1); f = Fig('marodeur'); leib(f, 'marodeur', H=1.88, frei=[(-.31, .37, .3, 1.03)], hand=.14, saum=.0, hands=(G((-.44, -.30, 1.16), ax), O((.40, -.34, 1.02), (0, -.8, -.4), (-.4, 0, .9))), poles=((-1, .4, -.3), (1, .4, -.4)), chest=(7, 0, -10), head=(-4, 0, 6), feet=((-.18, .10, -20), (.15, -.14, 8))); return fertig(held(f, 'Schwert', sword(.92, .016, .12, .10, 4, seed=92), EISEN, 1.9, axis=ax, x=(1, 0, 0)), 1.0)
def mineur():
    ax = D(.30, -.25, 1); f = Fig('mineur'); leib(f, 'mineur', H=1.70, frei=[(-.35, .40, .3, .98)], arm_r=.17, hand=.15, saum=.0, hands=(G((-.36, -.36, .92), ax), G((.24, -.40, 1.12), ax)), poles=((-1, .4, -.2), (1, .4, -.3)), chest=(8, 0, -4), head=(-6, 0, 0), feet=((-.18, .06, -16), (.17, -.08, 14))); return fertig(ding(f, 'Hacke', pickaxe(-.40, .52), EISEN, 2.2, frame(ax, (1, .2, 0)), f.J['handR'] + ax * .06), 1.0)
# ---- animals and riders ----
from koerper import tier, flieger
def leichenhund(): f = Fig('leichenhund'); tier(f, os.path.join(M, 'leichenhund.glb'), 1.0); return dummy_(f)
def schwarzer_hund(): f = Fig('schwarzer_hund'); tier(f, os.path.join(M, 'schwarzer_hund.glb'), 1.28); return dummy_(f)
def dummy_(f): f.clay('Augen', pouch(), 'leather', .4, k=.01, t=f.J['leib']); return f
def wodansrabe(): f = Fig('wodansrabe'); flieger(f, os.path.join(M, 'wodansrabe.glb'), 1.9); Z = f.beilagen[0]; Z['p'][:, 2] += 1.15; [v.__setitem__(2, v[2] + 1.15) for v in f.J.values()]; return dummy_(f)
ROSS = dict(ross=1, haupt=None, hals=(.27, .60), leib=(.50, .58), schweif=(.90, .60), vbein=(.33, .50), vknie=(.33, .27), hbein=(.80, .52), hknie=(.82, .29), bein_r=.075)
def grabritter():
    from units_myth import heater
    f = Fig('grabritter'); tier(f, os.path.join(M, 'ross_orden.glb'), 1.95, tris=8., **ROSS); ax = D(-.18, .10, 1); z = 1.50; J = leib(f, 'grabritter', H=1.84, hand=.16, saum=.0, sitz=(0, .06, z), hands=(G((-.42, -.20, z + .74), ax), O((.30, -.36, z + .26), (0, -1, 0), (-1, 0, 0))), poles=((-1, .2, -.4), (.8, .5, -.4)), feet=((-.40, -.20, -8, z - .74), (.40, -.20, 8, z - .74)), tris=9.); f.mehr = 1.3
    held(f, 'Schwert', sword(.82, .032, .11, .100, 0, seed=16), SILBER, 2., axis=ax, x=(0, 1, 0)); return ding(f, 'Schild', heater(), 'dark', 2.4, rot(5, 0, 18), J['handL'] + V(.04, -.09, 0))
def wilder_jaeger():
    from relics import spear
    f = Fig('wilder_jaeger'); tier(f, os.path.join(M, 'ross_jagd.glb'), 1.95, tris=8., **ROSS); ax = D(-.10, -.75, .30); z = 1.50; leib(f, 'wilder_jaeger', H=2.02, hand=.16, saum=.0, hals=.76, sitz=(0, .06, z), hands=(G((-.40, -.12, z + .66), ax), O((.22, -.40, z + .22), (0, -1, 0), (-1, 0, 0))), poles=((-1, .4, -.3), (1, .5, -.4)), feet=((-.40, -.20, -8, z - .74), (.40, -.20, 8, z - .74)), tris=9.); f.mehr = 1.3; return held(f, 'Speer', spear(-.95, 1.05, .34), SILBER, 2., axis=ax, x=None)
def kuerassier():
    f = Fig('kuerassier'); tier(f, os.path.join(M, 'ross_kuerass.glb'), 1.95, tris=8., **ROSS); ax = D(-.12, -.45, .80); z = 1.50; leib(f, 'kuerassier', H=1.86, frei=[(-.31, .29, .5, 1.06)], hand=.16, saum=.0, sitz=(0, .06, z), hands=(G((-.42, -.24, z + .62), ax), O((.20, -.40, z + .20), (0, -1, 0), (-1, 0, 0))), poles=((-1, .3, -.4), (.8, .5, -.4)), feet=((-.40, -.20, -8, z - .74), (.40, -.20, 8, z - .74)), tris=9.); f.mehr = 1.3
    return held(f, 'Schwert', sword(.92, .026, .11, .10, 0, seed=93), SILBER, 2., axis=ax, x=(0, 1, 0))
UNITS = {k: v for k, v in list(globals().items()) if callable(v) and k in """bauer stadtwache armbrust ritter buechsenschuetze spiessknecht moench priester kleriker heideschwester grabbruder grossmeister seraph cherub ghul zombie geist nachzehrer moorleiche wasserleiche gefallene_schwester grabdruidin fleischriese nachtvogt seuchenvogt widukind ratsherr kopfloser ertrunkener
hexe druide druidin rattenfaenger erbin heidekoenigin brockenhexe mittagsfrau moorgeist wode zwergenkoenig sachsenkrieger hackelberg irrlicht lutki wassermann rusalka schlangenkoenig wattjungfrau klabautermann blanker_hans leichenhund schwarzer_hund wodansrabe grabritter wilder_jaeger musketier hexenjaeger praedikant hexenrichter aschenhexe galgenmann grenadier pestarzt kommandant kuerassier marodeur mineur""".split()}
