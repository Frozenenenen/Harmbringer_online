"""Skeletons of the bone yard."""
import numpy as np
from kit import *
from body import skeleton, bone, long_bone
from gear import *
D = lambda *a: np.array(a, float) / np.linalg.norm(a)

def skelett():
    f = Fig('skelett'); ax = D(-.10, -.62, .80); r = V(-.34, -.30, 1.10); l = V(.30, -.33, 1.13)
    J = skeleton(f, (dict(at=r, axis=ax, back=(.15, 1, .3)), dict(at=l, axis=(0, .15, 1), back=(-.5, 1, 0))), ((-.17, .06, -20), (.15, -.16, 14)), chest=(.0, -.035, 1.235), chest_r=(8, 0, -8), head=(-.005, -.075, 1.555), head_r=(-10, 0, -6), jaw=.9, seed=1)
    f.clay('Schwert', sword(.56, .027), 'iron', 2.2, R=frame(ax, (1, 0, 0)), t=r); f.clay('Schild', round_shield(), 'wood', 3., R=rot(6, 0, 24), t=l + V(.055, -.075, 0)); f.clay('Helm', helm('nacken'), 'iron', 3., R=J['HR'], t=J['head']); return f

def bogner():
    f = Fig('bogner'); aim = D(-.03, -1, .05); r = V(-.075, -.075, 1.425); l = V(-.02, -.555, 1.435); by = np.stack([np.cross(-aim, (0, 0, 1)), -aim, np.cross(aim, np.cross(aim, (0, 0, 1))) * -1], 1); by[:, 2] /= np.linalg.norm(by[:, 2]); by[:, 0] = np.cross(by[:, 1], by[:, 2])
    J = skeleton(f, (dict(at=r, axis=(0, 0, 1), back=(-.55, 1, .0)), dict(at=l, axis=by[:, 2], back=(.12, 1, -.05))), ((-.19, .16, -62), (.10, -.17, -4)), chest=(-.01, .01, 1.225), chest_r=(4, 0, -58), hip_r=(0, 0, -30), head=(.045, -.015, 1.565), head_r=(-4, 0, 6), elbows=((-1, .6, .5), (.5, .2, -1)), knees=((-.8, -.7, 0), (.2, -1, 0)), jaw=.35, seed=4)
    b, t1, t2 = bow(1.28); f.clay('Bogen', b, 'wood', 2.2, R=by, t=l - by[:, 1] * .02); w = lambda p: by @ p + l - by[:, 1] * .02; nock = r + V(.030, -.030, .0); f.clay('Sehne', wire([w(t1), nock, w(t2)]), 'rope', .5); f.clay('Pfeil', arrow(.60), 'wood', .9, R=frame(aim), t=nock - aim * .02)
    f.sheet('Gugel', **hood(J, 'cloth', seed=5, tip=.04), tris=4.2); C = J['C']; f.clay('Koecher', quiver(), 'leather', 2.4, R=C @ rot(-8, 22, 0), t=J['chest'] + C @ V(.04, .205, .02)); P = [(-.10, .15, .15), (-.13, .02, .215), (-.09, -.12, .15), (.04, -.135, .0), (.15, -.06, -.14), (.13, .10, -.18), (.03, .17, -.10)]; U = [(1, .4, .2), (1, .1, .2), (.8, 0, .6), (.6, 0, .8), (.3, -.3, .9), (-.5, 0, .8), (-.5, .2, .8)]
    f.sheet('Riemen', **strap([J['chest'] + C @ V(*p) for p in P], [C @ V(*u) for u in U], .024), tris=.9); return f

def schleuderer():
    f = Fig('schleuderer'); r = V(-.33, .02, 1.735); l = V(.40, -.30, 1.20); J = skeleton(f, (dict(at=r, axis=D(.1, -.1, 1), back=(.25, .1, -1) if False else (.6, .35, -.1)), dict(at=l, axis=D(.2, 1, .3), back=(-.6, .6, .3))), ((-.20, .13, -38), (.15, -.19, 8)), chest=(-.01, .0, 1.235), chest_r=(-4, 6, -24), hip_r=(0, 0, -12), head=(.02, -.045, 1.565), head_r=(-10, 0, 4), elbows=((-1, .3, .1), (.6, .4, -.7)), knees=((-.6, -.8, 0), (.2, -1, 0)), jaw=1.1, seed=2)
    from parts import skull_clay
    p0 = r + V(0, 0, .02); e = V(-.60, -.26, 1.90); T = np.linspace(0, 1, 26); path = lambda s: [p0 + (e - p0) * t + V(-.04 * s, .05 * s, .16) * np.sin(t * np.pi) * (1 if s > 0 else .55) + V(.0, .0, .02) * s * t for t in T]
    f.clay('Schnur1', wire(path(1), .0062), 'rope', .7); f.clay('Schnur2', wire(path(-1), .0062), 'rope', .7); f.clay('Schnurende', wire([r - V(0, 0, .05) + V(np.sin(t * 9) * .012, .01 * t, -.13 * t) for t in np.linspace(0, 1, 14)], .0060), 'rope', .4); f.put('Geschoss', canon('schaedel_3_10', lambda: skull_clay(.13, .1, 3)), 'bone', rot(-20, 0, -40), .0072, e + V(0, 0, -.02), 2.2)
    f.put('Vorrat', canon('schaedel_3_10', None), 'bone', rot(-5, 10, 30), .0070, l + V(.02, -.045, .035), 1.6); H = J['H']; f.clay('Tasche', pouch(), 'leather', 2., R=rot(0, 0, 65), t=J['hip'] + V(.185, -.03, .0)); f.put('Tascheninhalt', canon('schaedel_3_10', None), 'bone', rot(-40, 20, 60), .0058, J['hip'] + V(.185, -.02, .055), 1.)
    a = np.linspace(0, 2 * np.pi, 15); f.sheet('Gurt', **strap([J['hip'] + V(np.cos(t) * .172, .012 + np.sin(t) * .108, .070 - .045 * np.cos(t)) for t in a], [(0, 0, 1)] * 15, .026, studs=1), tris=1.2); C = J['C']; P = [(.17, .06, .19), (.10, -.10, .16), (-.04, -.135, .02), (-.15, -.07, -.15), (-.13, .10, -.16), (.03, .16, .02), (.15, .11, .16)]; return f

def knochenschuetze():
    f = Fig('knochenschuetze'); aim = D(.03, -1, -.08); o = V(-.045, -.20, 1.225); R = np.stack([np.cross((0, 0, 1), aim) * 1., -np.cross(aim, np.cross((0, 0, 1), aim)) * 1., aim], 1); R = R / np.linalg.norm(R, axis=0); R[:, 0] = np.cross(R[:, 1], R[:, 2]); l = o + aim * .23 + V(0, 0, -.005)
    J = skeleton(f, (dict(at=o + V(0, .04, -.02), axis=D(0, .55, -.85) * -1, back=(-.35, 1, -.15)), dict(at=l, axis=aim, back=(.65, .15, -.75))), ((-.17, .10, -28), (.14, -.14, 8)), chest=(-.01, -.015, 1.225), chest_r=(6, 0, -20), hip_r=(0, 0, -10), head=(-.02, -.055, 1.55), head_r=(0, 0, -2), elbows=((-1, .5, -.4), (.8, .2, -.7)), jaw=.35, seed=5)
    f.clay('Armbrust', crossbow(), 'wood', 5.5, R=R, t=o); f.sheet('Haube', **hood(J, 'iron', relief=mail, mantle=.9, wide=1.0, n=(760, 620), seed=7), tris=5.); f.clay('Koecher', quiver(6), 'leather', 2., R=rot(10, -14, 0), k=.8, t=J['hip'] + V(.20, .03, .0)); a = np.linspace(0, 2 * np.pi, 15); f.sheet('Gurt', **strap([J['hip'] + V(np.cos(t) * .172, .012 + np.sin(t) * .108, .070 - .035 * np.cos(t)) for t in a], [(0, 0, 1)] * 15, .026, studs=1), tris=1.2); return f

def knochentrommler():
    f = Fig('knochentrommler'); c = V(.05, -.30, .98); n = D(-.10, -.42, 1); R = frame(n); top = c + n * .085; r, l = V(-.20, -.36, 1.27), V(.28, -.34, 1.20); aim = lambda h, x: D(*(top + V(x, .01, .0) - h)); ar, al = aim(r, -.05), aim(l, .04)
    J = skeleton(f, (dict(at=r, axis=ar, back=(-.4, 1, .3)), dict(at=l, axis=al, back=(.3, 1, .3))), ((-.16, -.10, -14), (.17, .08, 24)), chest=(0, .02, 1.235), chest_r=(-4, 0, 4), head=(0, -.03, 1.57), head_r=(-12, 8, 4), elbows=((-1, .4, -.4), (1, .4, -.4)), jaw=1.2, seed=6)
    f.clay('Trommel', drum(), 'light', 3.6, R=R, t=c); [f.put('Schlegel' + s, cast(long_bone(.27, .0135, 'femur')), 'bone', R=frame(-a, (1, 0, 0)), t=h - a * .06, tris=1.2) for s, a, h in (('R', ar, r), ('L', al, l))]; f.clay('Kappe', cap_pointed(), 'cloth', 3., R=J['HR'], t=J['head'])
    C = J['C']; cc = J['chest']; P = [c + R @ V(-.118, .0, .05), cc + V(-.13, -.10, -.02), cc + V(-.02, -.145, .11), cc + V(.10, -.115, .19), cc + V(.155, .0, .235), cc + V(.13, .11, .16), cc + V(.10, .14, -.02), c + V(.10, .16, .10), c + R @ V(.118, .0, .05)]; U = [(0, .3, 1), (.6, 0, .7), (.7, 0, .7), (.8, .2, .5), (1, .1, 0), (1, 0, .2), (.9, 0, 0), (.4, .5, .6), (0, .3, 1)]; f.sheet('Riemen', **strap(P, U, .028, studs=1), tris=1.2); return f
UNITS = dict(skelett=skelett, bogner=bogner, schleuderer=schleuderer, knochenschuetze=knochenschuetze, knochentrommler=knochentrommler)
