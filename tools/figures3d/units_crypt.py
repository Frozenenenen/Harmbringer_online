"""Armoured and robed skeletons from crypt and bone yard."""
import numpy as np
from kit import *
from body import skeleton
from gear import *
from wear import *
from arms import *
from parts import skull_clay
D = lambda *a: np.array(a, float) / np.linalg.norm(a)

def gruftwaechter():
    f = Fig('gruftwaechter'); ax = D(-.06, -.22, 1); r = V(-.37, -.26, 1.20); l = V(.31, -.27, 1.02); f.skip = {'Becken'}
    J = skeleton(f, (dict(at=r, axis=ax, back=(.1, 1, .1)), dict(at=l, axis=(0, 0, 1), back=(-.35, 1, .1))), ((-.17, .05, -20), (.15, -.12, 10)), chest=(0, -.01, 1.235), chest_r=(3, 0, -8), head=(-.005, -.045, 1.56), head_r=(-6, 0, -4), elbows=((-1, .5, -.6), (.9, .6, -.4)), jaw=.7, seed=1)
    f.clay('Hammer', hammer(), 'iron', 2.6, R=frame(ax, (1, .15, 0)), t=J['handR']); f.clay('Sargdeckel', coffin(), 'wood', 4.6, R=rot(3, 0, 12), t=l + V(.03, -.085, -.26)); f.clay('Helm', helm('nacken'), 'iron', 3., R=J['HR'], t=J['head'])
    f.sheet('Kettenhemd', **garment(J, 'iron', .30, mail, 1.02, .8, seed=5, tear=.015, n=(820, 700)), tris=6.); [f.sheet('Aermel' + s, **sleeve(J, s, 'iron', .95, (.098, .086, .072, .066, .064), relief=mail, seed=3 + i, tear=.012, n=(400, 330)), tris=1.8) for i, s in enumerate('RL')]
    a = np.linspace(0, 2 * np.pi, 19); f.sheet('Gurt', **strap([J['hip'] + V(np.cos(t) * .184, .004 + np.sin(t) * .140, .155 - .02 * np.cos(t)) for t in a], [(0, 0, 1)] * 19, .034, studs=1), tris=1.2); plate_legs(f, J, 'iron', thigh=False); boots(f, J, 'leather', (-20, 10)); f.skip |= {'FussR', 'FussL'}
    f.drop(); return f

def totenpikenier():
    f = Fig('totenpikenier'); ax = D(-.03, -.05, 1); r = V(-.33, -.24, 1.16); f.skip = {'Becken'}
    J = skeleton(f, (dict(at=r, axis=ax, back=(.15, 1, .1)), None), ((-.16, .02, -24), (.15, -.11, 14)), chest=(0, .0, 1.235), chest_r=(2, 0, -6), head=(0, -.03, 1.565), head_r=(-8, 0, 5), elbows=((-1, .5, -.6), (.8, .8, -.2)), jaw=1.0, seed=7, head_mat='skin')
    f.clay('Pike', pike(), 'wood', 1.8, R=frame(ax), t=J['handR']); f.clay('Brustpanzer', cuirass(fauld=2, dents=4), 'iron', 5., R=J['C'], t=J['chest']); f.skip |= {'Rippen'}; f.clay('Helm', helm('hut'), 'iron', 3., R=J['HR'], t=J['head'])
    for i, s in enumerate('RL'): f.sheet('Aermel' + s, **sleeve(J, s, 'cloth', 1.02, (.075, .098, .100, .092, .060), puff=2, seed=3 + i, tear=.03), tris=2.2); f.sheet('Unteraermel' + s, **forearm(J, s, 'light', (.056, .054, .048, .044)), tris=1.1)
    for i, s in enumerate('RL'): f.sheet('Hose' + s, **hose(J, s, 'cloth', 'light', seed=5 + i), tris=2.6)
    boots(f, J, 'leather', (-24, 14)); f.skip |= {'FussR', 'FussL', 'OberschenkelR', 'OberschenkelL'}; f.drop(); return f

def knochenbuechser():
    f = Fig('knochenbuechser'); aim = D(.04, -1, -.03); o = V(-.075, -.16, 1.215); X = np.cross((0, 0, 1), aim); X /= np.linalg.norm(X); R = np.stack([X, -np.cross(aim, X), aim], 1); l = o + aim * .25
    J = skeleton(f, (dict(at=o + V(0, 0, -.005), axis=aim, back=(-.35, .6, -.5)), dict(at=l, axis=aim, back=(.65, .15, -.75))), ((-.18, .12, -30), (.13, -.15, 8)), chest=(-.01, .0, 1.225), chest_r=(6, 0, -24), hip_r=(0, 0, -12), head=(-.02, -.045, 1.55), head_r=(-2, 0, 0), elbows=((-1, .5, -.3), (.8, .2, -.7)), jaw=.9, seed=8)
    f.clay('Buechse', gonne(), 'iron', 4.2, R=R, t=o); f.clay('Helm', helm('hut'), 'iron', 3., R=J['HR'], t=J['head']); f.sheet('Kittel', **garment(J, 'leather', .16, None, .98, .7, seed=9, fold=.7, belt=True, tear=.10), tris=4.6); [f.sheet('Aermel' + s, **sleeve(J, s, 'leather', .62, (.080, .084, .076, .070), seed=4 + i, tear=.05), tris=1.3) for i, s in enumerate('RL')]; f.clay('Tasche', pouch(), 'leather', 1.8, R=rot(0, 0, 60), t=J['hip'] + V(.205, -.05, .10))
    C, c = J['C'], J['chest']; P = [(-.12, -.02, .235), (-.10, -.125, .14), (.02, -.155, .02), (.15, -.10, -.12), (.17, .06, -.16), (.05, .145, -.02), (-.08, .12, .16)]; U = [(1, .2, .2), (.9, 0, .5), (.8, 0, .7), (.6, .2, .8), (-.3, 0, 1), (-.6, 0, .8), (-.9, 0, .4)]; f.sheet('Riemen', **strap([c + C @ V(*p) for p in P], [C @ V(*u) for u in U], .026, studs=1), tris=1.1)
    for x, y, z in ((-.05, -.158, .085), (.0, -.170, .035), (.055, -.158, -.015), (.105, -.135, -.065)): f.clay('Pulver' + str(int(z * 1000)), flask(), 'wood', .5, R=C @ rot(0, 0, 0), t=c + C @ V(x, y - .012, z - .035))
    return f
def flask(h=.0016): s = Clay((-.03, -.03, -.05), (.03, .03, .05), h); s.cap((0, 0, -.022), (0, 0, .012), .0150, .0140, .003); s.cap((0, 0, .015), (0, 0, .032), .0105, .0095, .002); s.ring((0, 0, .016), .014, .014, .0028, .001); return s

def todesritter():
    f = Fig('todesritter'); ax = D(-.05, -.16, 1); r = V(-.35, -.30, 1.04); l = V(.24, -.20, 1.05); f.skip = {'Rippen', 'Becken', 'FussR', 'FussL', 'OberschenkelR', 'OberschenkelL', 'SchienbeinR', 'SchienbeinL', 'OberarmR', 'OberarmL', 'UnterarmR', 'UnterarmL'}
    J = skeleton(f, (dict(at=r, axis=ax, back=(.1, 1, .15)), dict(at=l, axis=(.5, 0, 1), back=(.7, .6, .3))), ((-.19, .06, -24), (.18, -.12, 16)), chest=(0, .0, 1.235), chest_r=(4, 0, -6), head=(0, -.05, 1.555), head_r=(-2, 0, -4), elbows=((-1, .6, -.4), (1, .5, -.2)), jaw=.3, seed=3, hand_mat='dark')
    f.clay('Schwert', sword(1.12, .034, .20, .125, 4, seed=5), 'iron', 3.2, R=frame(ax, (1, 0, 0)), t=J['handR']); f.clay('Brustpanzer', cuirass(fauld=3, dents=1, straps=True), 'dark', 6., R=J['C'], t=J['chest']); plate_arms(f, J, 'dark', big=1.14); plate_legs(f, J, 'dark'); boots(f, J, 'dark', (-24, 16), True)
    [f.sheet('Hose' + s, **hose(J, s, 'dark', 'dark', seed=2 + i, slashed=False, to=.62, r=(.080, .092, .088, .078, .070)), tris=1.3) for i, s in enumerate('RL')]
    f.clay('Kragen', collar(), 'dark', 1.8, R=J['C'], t=J['chest']); f.sheet('Umhang', **cape(J, 'cloth', 1.22, .33, back=.17), tris=4.6); f.sheet('Schurz', **tabard(J, 'cloth'), tris=1.4); f.drop(); return f.scale(1.08)
def collar(h=.0024):
    s = Clay((-.17, -.17, .14), (.17, .19, .36), h); g = lambda P: np.arctan2(P[..., 1] - .012, P[..., 0]); s.fn((-.16, -.16, .16), (.16, .18, .35), lambda P: np.maximum(np.abs(np.hypot(P[..., 0], (P[..., 1] - .012) / .96) - .098 - (P[..., 2] - .20) * .30) - .0055, np.maximum(.19 - P[..., 2], P[..., 2] - .262 - .055 * np.clip(np.sin(g(P)) * .8 + .2, 0, 1))) * .9, .001)
    s.chain([V(np.cos(a) * (.117 + .0165 * np.clip(np.sin(a) * .8 + .2, 0, 1)), .012 + np.sin(a) * (.112 + .016 * np.clip(np.sin(a) * .8 + .2, 0, 1)), .262 + .055 * np.clip(np.sin(a) * .8 + .2, 0, 1)) for a in np.linspace(0, 6.283, 49)], .0068, .002); s.rough((60, .0014, 3), (200, .0006, 5), band=.007); return s

def knochenhexer():
    f = Fig('knochenhexer'); ax = D(-.03, -.04, 1); r = V(-.35, -.27, 1.14); l = V(.32, -.34, 1.17); f.skip = {'Becken', 'OberschenkelR', 'OberschenkelL'}
    J = skeleton(f, (dict(at=r, axis=ax, back=(.15, 1, .1)), dict(at=l, axis=D(.3, 1, .35), back=(-.5, .6, -.35))), ((-.11, .02, -14), (.12, -.10, 12)), chest=(0, .0, 1.225), chest_r=(5, 0, -4), head=(0, -.055, 1.54), head_r=(0, 0, 2), elbows=((-1, .6, -.5), (.8, .6, -.6)), jaw=.6, seed=9)
    f.clay('Knochenstab', bone_staff(), 'bone', 3.4, R=frame(ax, (1, .3, 0)), t=J['handR']); f.clay('Nebel', fogball(), 'light', 3.4, t=J['handL'] + V(.01, -.02, .135)); f.sheet('Robe', **garment(J, 'cloth', .775, None, 1.06, 1.25, seed=4, belt=True, tear=.07, split=.115, neck=.8, n=(760, 700)), tris=7.); f.sheet('Gugel', **hood(J, 'cloth', seed=11, mantle=.6, wide=1.10, opening=1.05, tip=.07), tris=4.4)
    [f.sheet('Aermel' + s, **sleeve(J, s, 'cloth', 1.92, (.084, .078, .072, .072, .080, .092), drop=.16, seed=6 + i, tear=.05), tris=2.8) for i, s in enumerate('RL')]; f.drop(); return f

def nekromant():
    f = Fig('nekromant'); ax = D(-.02, -.03, 1); r = V(-.36, -.25, 1.18); l = V(.17, -.33, 1.20); f.skip = {'Becken', 'Rippen', 'OberschenkelR', 'OberschenkelL', 'SchienbeinR', 'SchienbeinL'}
    J = skeleton(f, (dict(at=r, axis=ax, back=(.15, 1, .1)), dict(at=l, axis=D(-.3, -.2, 1), back=(.6, .8, -.3))), ((-.11, .03, -16), (.12, -.10, 14)), chest=(0, -.01, 1.24), chest_r=(7, 0, -4), head=(0, -.075, 1.56), head_r=(4, 0, -4), elbows=((-1, .6, -.5), (1, .4, -.6)), jaw=1.3, seed=10, head_mat='skin')
    R = frame(ax, (1, .5, 0)); f.clay('Stab', crook(), 'wood', 2.6, R=R, t=J['handR']); tip = J['handR'] + R @ crook_tip(); k = tip - V(0, 0, .16); f.clay('Kette', chainlinks(tip, k), 'iron', .9); f.J['laterne'] = tip; f.put('Laterne', canon('schaedel_3_10', lambda: skull_clay(.13, .1, 3)), 'bone', rot(-4, 0, -14), .0098, k - V(0, 0, .085), 3.); f.sheet('Robe', **garment(J, 'cloth', .785, None, 1.08, 1.35, seed=8, neck=.8, tear=.045, n=(760, 700)), tris=7.)
    f.sheet('Gugel', **hood(J, 'cloth', seed=13, mantle=.8, wide=1.10, opening=1.0, tip=.09), tris=4.4); [f.sheet('Aermel' + s, **sleeve(J, s, 'cloth', 1.94, (.084, .078, .073, .074, .084, .098), drop=.20, seed=9 + i, tear=.05), tris=2.8) for i, s in enumerate('RL')]
    a = np.linspace(0, 2 * np.pi, 21); f.sheet('Gurt', **strap([J['hip'] + V(np.cos(t) * .172, .002 + np.sin(t) * .134, .205 - .012 * np.sin(t)) for t in a], [(0, 0, 1)] * 21, .030, 'rope'), tris=1.1); z = J['hip'][2] + .2; f.clay('Strick', wire([V(.035 + .012 * np.sin(t * 5), -.145 - .035 * t, z - .40 * t) for t in np.linspace(0, 1, 16)], .0085), 'rope', .6); f.drop(); return f
UNITS = dict(gruftwaechter=gruftwaechter, totenpikenier=totenpikenier, knochenbuechser=knochenbuechser, todesritter=todesritter, knochenhexer=knochenhexer, nekromant=nekromant)
