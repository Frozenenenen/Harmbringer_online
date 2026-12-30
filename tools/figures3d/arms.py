"""More weapons and things to hold: hammer, coffin lid, pike, hand cannon, staffs. A weapon points along +z with the hand at 0."""
import numpy as np
from kit import *
from gear import S2
from body import long_bone
def shaft(s, a, b, r, seed=2): s.cap((0, 0, a), (0, 0, b), r, r * .92, .002)
def hammer(h=.0019):
    s = Clay((-.13, -.07, -.24), (.13, .07, .42), h); shaft(s, -.20, .36, .0135); s.box((0, 0, .30), (.082, .038, .042), .006, .004); [s.box((x * .092, 0, .30), (.012, .046, .050), .004, .003) for x in S2]; s.ring((0, 0, .252), .016, .016, .006, .002); s.box((0, 0, .352), (.020, .016, .010), .003, .002); s.ell((0, 0, -.21), (.019, .019, .016), .003)
    s.chain([V(np.cos(a) * .0135, np.sin(a) * .0135, -.09 + a * .0016) for a in np.arange(0, 100, .5)], .003, .001); g = np.random.default_rng(2); [s.ell((x * .106, g.uniform(-.03, .03), .30 + g.uniform(-.03, .03)), (.008, .012, .012), .003, True) for x in S2 for _ in range(3)]; s.rough((60, .0013, 3), (200, .0007, 4), band=.006); return s
def coffin(H=1.24, h=.0032):
    """Coffin lid as a tower shield, looks towards -y, middle at 0."""
    s = Clay((-.31, -.09, -H / 2 - .03), (.31, .07, H / 2 + .03), h); w = lambda z: np.interp(z, [-H / 2, H * .22, H / 2], [.150, .262, .165])
    def f(P, g=0., d=.018, y0=0.):
        x, y, z = P[..., 0], P[..., 1] - y0, P[..., 2]; pl = np.abs(((x + .31) / .088) % 1 - .5) * .088; groove = .0045 * np.clip(1 - (.044 - pl) / .0045, 0, 1); grain = .0011 * np.sin(x * 260 + 5 * np.sin(z * 7 + np.floor((x + .31) / .088) * 2)); return np.maximum(np.maximum(np.abs(y) - d + groove + grain, (np.abs(x) - w(z) + g) * .93), np.abs(z) - H / 2 + g)
    s.fn((-.29, -.03, -H / 2), (.29, .03, H / 2), f); s.fn((-.29, -.06, -H / 2), (.29, .0, H / 2), lambda P: f(P, .040, .015, -.026), .003); C = [V(x * w(z), -.004, z) for x, z in ((-1, -H / 2), (-1, H * .22), (-1, H / 2), (1, H / 2), (1, H * .22), (1, -H / 2), (-1, -H / 2))]; s.chain(C, .0135, .004)
    s.box((0, -.046, .02), (.022, .008, .40), .003, .001); s.box((0, -.046, .20), (.125, .008, .022), .003, .001); [s.box(c, r, .003, .001) for c, r in (((0, -.047, .42), (.036, .008, .012)), ((0, -.047, -.38), (.036, .008, .012)), ((-.125, -.047, .20), (.012, .008, .036)), ((.125, -.047, .20), (.012, .008, .036)))]
    [s.ell((x, -.056, z), (.0085,) * 3, .002) for x, z in ((0, .36), (0, .20), (0, .04), (0, -.14), (0, -.32), (-.09, .20), (.09, .20))]; s.chain([V(-.17, -.045, .36), V(-.12, -.05, .28), V(-.13, -.045, .16)], [.002, .0065, .002], .002, True); s.chain([V(.10, -.05, -.60), V(.07, -.05, -.48), V(.09, -.05, -.40)], [.011, .006, .001], .002, True)
    s.box((0, .035, 0), (.03, .012, .07), .004, .003); s.rough((45, .0016, 2), band=.007); return s
def pike(L=2.45, back=-1.13, h=.0023):
    s = Clay((-.045, -.045, back - .02), (.045, .045, L + back + .02), h); top = L + back; s.cap((0, 0, back), (0, 0, top - .24), .0145, .0125, .001); s.cap((0, 0, top - .27), (0, 0, top - .19), .0165, .0135, .003); s.fn((-.04, -.02, top - .20), (.04, .02, top), lambda P: (np.abs(P[..., 0]) / (.027 * np.clip((top - P[..., 2]) / .15, 0, 1) * np.clip((P[..., 2] - top + .205) / .05, .25, 1) + 1e-3) + np.abs(P[..., 1]) / .010 - 1) * .008, .001)
    [s.box((x * .0155, 0, top - .36), (.0035, .006, .10), .001, .001) for x in S2]; s.cap((0, 0, back), (0, 0, back + .05), .0165, .016, .002); s.rough((70, .0011, 3), (220, .0006, 5), band=.005); s.far = tubes([([V(0, 0, back), V(0, 0, top - .2)], .017, 3), ([V(0, 0, top - .21), V(0, 0, top - .14), V(0, 0, top)], [.014, .026, .003], 3)]); return s
def gonne(h=.0021):
    """Hand cannon: short iron tube on a long pole, muzzle towards +z, touch hole up (-y)."""
    s = Clay((-.07, -.08, -.66), (.07, .08, .62), h); s.cap((0, 0, -.62), (0, 0, .24), .0185, .0205, .002); s.cap((0, 0, .17), (0, 0, .58), .044, .038, .004); [s.ring((0, 0, z), r, r, .0085, .003) for z, r in ((.575, .037), (.44, .040), (.30, .043), (.17, .044))]; s.cap((0, 0, .47), (0, 0, .62), .021, .021, 0, True); s.box((0, 0, .635), (.1, .1, .045), 0, 0, True); s.ell((0, -.047, .215), (.013, .008, .015), .003); s.cap((0, -.07, .215), (0, -.03, .215), .0042, .0042, 0, True)
    [s.box((x * .020, 0, .10), (.004, .012, .09), .002, .002) for x in S2]; [s.ring((0, 0, z), .021, .021, .006, .002) for z in (.03, .13)]; s.chain([V(0, .02, .34), V(0, .075, .32), V(0, .070, .28)], [.010, .008, .004], .004); s.rough((50, .0018, 2), (200, .0008, 4), band=.007); s.far = tubes([([V(0, 0, -.62), V(0, 0, .2)], .021, 4), ([V(0, 0, .17), V(0, 0, .59)], [.050, .044], 5)]); return s
def musket(h=.0022):
    """Matchlock musket: long barrel in a wooden stock with a bent butt, muzzle towards +z, lock up (-y)."""
    s = Clay((-.07, -.10, -.50), (.07, .15, .86), h); s.cap((0, -.006, -.02), (0, -.006, .82), .0205, .0165, .002); s.cap((0, .016, -.10), (0, .016, .70), .0215, .015, .004); s.chain([V(0, .014, -.08), V(0, .030, -.18), V(0, .062, -.30), V(0, .078, -.44)], [.023, .026, .036, .046], .010); [s.ring((0, 0, z), .024, .024, .005, .002) for z in (.12, .38, .64)]
    s.cap((0, -.006, .74), (0, -.006, .86), .009, .009, 0, True); s.box((.026, 0, -.02), (.005, .018, .055), .002, .002); s.chain([V(.030, -.012, .03), V(.034, -.050, .015), V(.030, -.060, -.03)], .005, .002); s.chain([V(0, .045, -.02), V(0, .066, -.07), V(0, .058, -.13)], .004, .002); s.rough((50, .0016, 2), band=.007)
    s.far = tubes([([V(0, 0, -.05), V(0, 0, .82)], [.026, .019], 5), ([V(0, .014, -.05), V(0, .078, -.44)], [.026, .046], 4)]); return s
def torch(h=.0024):
    s = Clay((-.06, -.06, -.24), (.06, .06, .34), h); s.cap((0, 0, -.22), (0, 0, .20), .014, .018, .003); s.cap((0, 0, .17), (0, 0, .29), .032, .038, .008); [s.ring((0, 0, z), .035, .035, .006, .003) for z in (.19, .235)]; s.rough((60, .002, 3), band=.007); s.far = tubes([([V(0, 0, -.22), V(0, 0, .18)], .017, 4), ([V(0, 0, .17), V(0, 0, .29)], [.034, .040], 5)]); return s
def bone_staff(z0=-1.10, z1=.72, h=.0022):
    """Staff of three tied thigh bones, a claw of ribs on top."""
    s = Clay((-.13, -.08, z0 - .02), (.13, .08, z1 + .20), h); Z = np.linspace(z0, z1, 4)
    for i in range(3): a, b = Z[i], Z[i + 1]; s.bone((.004 * (-1) ** i, 0, a + .02), (-.004 * (-1) ** i, .003, b - .01), .0165, knob=1.7); [s.ell((x * .014, 0, b - .012), (.019, .020, .017), .008) for x in S2]
    for z in Z[1:]: s.chain([V(np.cos(a) * .023, np.sin(a) * .023, z - .055 + a * .0022) for a in np.arange(0, 44, .4)], .0042, .001)
    for x in S2: s.chain([V(x * .012, 0, z1 - .01), V(x * .075, 0, z1 + .04), V(x * .100, 0, z1 + .11), V(x * .055, 0, z1 + .175)], [.013, .012, .010, .003], .006)
    s.rough((60, .0014, 3), (220, .0006, 5), band=.006); s.far = tubes([([V(0, 0, z0), V(0, 0, z1)], .021, 4)] + [([V(0, 0, z1 - .02), V(x * .10, 0, z1 + .09), V(x * .055, 0, z1 + .18)], [.015, .013, .003], 3) for x in S2]); return s
def crook(z0=-1.10, z1=.62, h=.0022):
    """Knotty wooden staff with a hook at the top; the thing hangs at crook_tip."""
    s = Clay((-.07, -.23, z0 - .02), (.07, .06, z1 + .15), h); g = np.random.default_rng(6); P = [V(.010 * np.sin(z * 5), .008 * np.cos(z * 6), z) for z in np.linspace(z0, z1, 14)]; s.chain(P, np.linspace(.0145, .0205, 14), .006); s.chain([P[-1], V(0, -.02, z1 + .07), V(0, -.075, z1 + .115), V(0, -.145, z1 + .095), V(0, -.175, z1 + .03)], [.0205, .021, .018, .013, .007], .006)
    [s.ell(P[i] + V(*(g.normal(size=3) * .010)), (.018, .018, .024), .012) for i in (2, 4, 7, 9, 11)]; [s.chain([P[i] + V(np.cos(a + q) * .021, np.sin(a + q) * .021, a * .02 - .06) for a in np.linspace(0, 6, 25)], .0035, .002, True) for i in (3, 8, 12) for q in (0, 2)]
    s.rough((55, .0022, 3), (220, .0008, 5), band=.008); s.far = tubes([([P[0], P[6], P[-1], V(0, -.075, z1 + .115), V(0, -.175, z1 + .03)], [.018, .020, .022, .019, .008], 4)]); return s
crook_tip = lambda z1=.62: V(0, -.172, z1 + .035)
def chainlinks(a, b, n=6, r=.013, h=.0017):
    a, b = V(*a), V(*b); s = Clay(np.minimum(a, b) - .025, np.maximum(a, b) + .025, h); d = (b - a) / n
    for i in range(n): c = a + d * (i + .5); q = V(1, 0, 0) if i % 2 else V(0, 1, 0); e = d * .62; s.chain([c + q * np.cos(t) * r * .7 + e * np.sin(t) for t in np.linspace(0, 6.28, 17)], .0036, .001)
    s.far = tubes([([a, b], .006, 3)]); return s
def fogball(r=.085, h=.0024, seed=4):
    """Swirling ball of fog with a face in it, middle at 0."""
    m = r * 2.1; s = Clay((-m, -m, -m), (m, m, m * 1.25), h); s.ell((0, 0, 0), (r * .66,) * 3, .01); g = np.random.default_rng(seed)
    for i in range(16):
        a, t0, w = g.random() * 6.28, g.uniform(-1.0, .8), g.uniform(1.8, 3.6); P = [V(np.cos(a + t * w) * r * np.cos(t0 + t * .5) * (1 + .18 * t), np.sin(a + t * w) * r * np.cos(t0 + t * .5) * (1 + .18 * t), r * np.sin(t0 + t * .5) + .02 * t) for t in np.linspace(0, 1, 14)]; s.chain(P, .0125 * np.sin(np.linspace(.35, 3.05, 14)) + .002, .004)
    s.chain([V(0, 0, r * .7), V(.03, .01, r * 1.25), V(-.015, .0, r * 1.7), V(.02, 0, r * 2.2)], [.030, .022, .013, .002], .012); [s.ell((x * r * .36, -r * .98, r * .14), (r * .22, r * .3, r * .26), .006, True) for x in S2]; s.ell((0, -r * 1.0, -r * .42), (r * .18, r * .3, r * .30), .006, True); s.rough((40, .002, 2), band=.006); return s
