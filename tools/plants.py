"""Trees, shrubs and small plants of the world map, one function per look (kind_v)."""
import numpy as np
from nature_kit import Plant, Sheet

OAK, BEECH, BIRCH, ALDER, WILLOW, APPLE = (92, 108, 50), (92, 116, 48), (134, 146, 70), (74, 94, 48), (134, 140, 84), (98, 118, 58)
SPRUCE, PINE, JUNIPER = (62, 84, 56), (92, 112, 72), (80, 102, 66)


def limbs(p, base, tips, r, bend=.12, n=5):
    for t in tips: b, t = np.array(base, float), np.array(t, float); m = (b + t) / 2 + p.g.normal(0, bend, 3) * np.linalg.norm(t - b) - [0, 0, np.linalg.norm(t - b) * .08]; p.tube([b, m, t], [r, r * .7, r * .25], n, shade=.75)


def broad(seed, color, bark, H, R, trunk, blobs, cards, size, shape="oval", leaf=(.15, .075), n=110, clear=.3, flat=.75, squash=1., apples=False, birch=False, r0=.35):
    """Broadleaf tree: height H, crown radius R, blobs = number of crown parts."""
    s = Sheet(seed); [s.spray(i, n, color, *leaf, shape) for i in range(len(s.cells))]; s.bark(bark, birch=birch)
    if apples:
        for i in range(len(s.cells)): [s.leaf(i, *s.rng.uniform(.2, .8, 2), 0, .075, .075, (176, 58, 44) if s.rng.uniform() < .7 else (196, 150, 60), "round") for _ in range(9)]
    p = Plant(s); g = p.g; z0 = H * clear; mid = np.array([0, 0, (H + z0) / 2]); hz = (H - z0) / 2; B = [((0, 0, H - hz * .62), (R * .62, R * .62, hz * .60))]
    for k in range(blobs - 1): a = 2 * np.pi * k / (blobs - 1) + g.uniform(-.3, .3); q = g.uniform(.48, .60) * R; B.append(((np.cos(a) * q, np.sin(a) * q, mid[2] + hz * g.uniform(-.38, .22) * squash), (R * g.uniform(.44, .54), R * g.uniform(.44, .54), hz * flat * g.uniform(.52, .66))))
    lean = g.normal(0, .02 * H, 2); top = np.array([*lean, z0 + hz * .9]); p.tube([(0, 0, -1.2), (0, 0, .25), (lean[0] * .4, lean[1] * .4, z0 * .8), top], [r0 * 1.5, r0 * 1.12, r0 * .8, r0 * .3], 7); limbs(p, (lean[0] * .5, lean[1] * .5, z0 * .9), [np.array(b[0]) * [.9, .9, 1] for b in B[1:]], r0 * .42); p.crown(B, cards, size, range(len(s.cells)), mid - [0, 0, hz * .25]); return p


def eiche_a(): return broad(11, OAK, (112, 98, 80), 11.5, 5.6, 1, 7, 78, 1.55, "oak", (.125, .075), 190, .24, .85)
def eiche_b(): return broad(12, (100, 110, 50), (104, 92, 76), 10.0, 6.0, 1, 8, 84, 1.55, "oak", (.125, .075), 190, .22, .75)
def eiche_c(): return broad(13, (84, 100, 48), (112, 98, 80), 12.5, 5.0, 1, 7, 76, 1.5, "oak", (.125, .075), 190, .28, .9)
def buche_a(): return broad(21, BEECH, (142, 138, 126), 13.0, 5.2, 1, 7, 84, 1.45, "oval", (.10, .058), 220, .2, .95)
def buche_b(): return broad(22, (84, 108, 46), (136, 132, 122), 14.0, 4.8, 1, 7, 82, 1.45, "oval", (.10, .058), 220, .24, 1.)
def buche_c(): return broad(23, (104, 122, 50), (142, 138, 126), 12.0, 5.4, 1, 8, 84, 1.45, "oval", (.10, .058), 220, .18, .9)
def erle_a(): return broad(31, ALDER, (92, 84, 72), 11.5, 3.5, 1, 6, 60, 1.3, "round", (.09, .075), 160, .2, 1., r0=.26)
def erle_b(): return broad(32, (80, 98, 46), (92, 84, 72), 10.5, 3.7, 1, 6, 60, 1.3, "round", (.09, .075), 160, .18, 1., r0=.26)
def apfelbaum_a(): return broad(41, APPLE, (104, 92, 78), 5.2, 3.0, 1, 6, 48, .95, "oval", (.11, .065), 150, .3, .8, apples=True, r0=.2)
def apfelbaum_b(): return broad(42, (108, 122, 60), (104, 92, 78), 4.8, 3.2, 1, 6, 48, .95, "oval", (.11, .065), 150, .3, .8, apples=True, r0=.2)


def birch(seed, H, R, stems):
    s = Sheet(seed); [s.spray(i, 150, BIRCH, .085, .058, "round", droop=.12) for i in range(len(s.cells))]; s.bark((206, 202, 190), .8, True); p = Plant(s); g = p.g; B = []
    for k in range(stems):
        a = 6.28 * k / stems + g.uniform(0, 1); o = np.array([np.cos(a), np.sin(a)]) * (.5 if stems > 1 else 0); h = H * g.uniform(.86, 1); t = o * (1 + .22 * h * (stems > 1)); p.tube([(*o, -1), (*o, .2), (*(o * .5 + t * .5), h * .5), (*t, h * .94)], [.22, .17, .12, .03], 6)
        for q in range(7): z = h * (.34 + .56 * q / 6); b = g.uniform(0, 6.28); r = R * (1 - .55 * q / 6) * .55 / (1 if stems == 1 else 1.25); c = o + (t - o) * z / h + np.array([np.cos(b), np.sin(b)]) * r; B.append(((*c, z), (R * .40, R * .40, H * .11))); p.tube([(*(o + (t - o) * z / h), z - .6), (*c, z + .2)], [.05, .02], 3, shade=.8)
    p.crown(B, 84, 1.05, range(len(s.cells)), (0, 0, H * .5), .5); return p


def birke_a(): return birch(51, 11, 2.9, 1)
def birke_b(): return birch(52, 10, 2.7, 2)
def birke_c(): return birch(53, 9.4, 2.6, 3)


def conifer(seed, H, R, color, tiers=13, per=7, droop=.42, base=.09, bark=(98, 78, 62)):
    s = Sheet(seed); [s.branch(i, color) for i in range(len(s.cells))]; s.bark(bark); p = Plant(s); g = p.g; p.tube([(0, 0, -1), (0, 0, .3), (0, 0, H * .97)], [.34, .26, .03], 6, shade=.7)
    for k in range(tiers):
        f = k / (tiers - 1); z = H * (base + (.95 - base) * f ** .92); L = R * (1 - f) ** .8 + .55; n = per if f < .75 else 5; a0 = g.uniform(0, 6.28)
        for i in range(n):
            a = a0 + 2 * np.pi * i / n + g.normal(0, .12); d = np.array([np.cos(a), np.sin(a), 0]); l = L * g.uniform(.82, 1.12); dz = -l * (droop * (1 - f * .7) + g.normal(0, .05)); q = np.array([d[0] * l, d[1] * l, dz]); w = np.array([-d[1], d[0], 0]) * l * (.62 + .25 * f); c = np.array([0, 0, z]) + q / 2; up = np.array([0, 0, .55]); lo, hi = d * .30 + up * .6, d * .75 + up; nn = lambda v, m: v / np.linalg.norm(v) * m; deep = .74 + .26 * f; p.card(c, w, q / 2, i % len(s.cells), [nn(lo, .5 * deep), nn(lo, .5 * deep), nn(hi - w * .2, deep), nn(hi + w * .2, deep)], g.uniform() < .5)
    for i in range(3): a = i * 1.05; w = np.array([np.cos(a), np.sin(a), 0]) * .28; p.card((0, 0, H * .955), w, (0, 0, H * .055), 0, (0, 0, 1))
    return p


def fichte_a(): return conifer(61, 13, 3.0, SPRUCE)
def fichte_b(): return conifer(62, 14.5, 3.2, (56, 78, 54), 14)
def fichte_c(): return conifer(63, 11, 3.0, (68, 90, 58), 12)
def wacholder_a(): return column(65, 5.2, .95)
def wacholder_b(): return column(66, 4.0, 1.1)


def column(seed, H, R):
    s = Sheet(seed); [s.branch(i, JUNIPER, 13, 22, .075, .014, .36) for i in range(len(s.cells))]; s.bark((112, 90, 72)); p = Plant(s); g = p.g; p.tube([(0, 0, -.6), (0, 0, H * .8)], [.14, .04], 5, shade=.6)
    for k in range(30): f = k / 29; z = H * (.02 + .74 * f); a = k * 2.4; d = np.array([np.cos(a), np.sin(a), 0]); r = R * np.sin(np.pi * (.22 + .70 * f)) * .75; l = H * .15; q = d * .42 * R * .5 + [0, 0, l]; w = np.array([-d[1], d[0], 0]) * R * .52; p.card(d * r * .72 + [0, 0, z + l * .7], w, q, k % len(s.cells), [d * .55 + [0, 0, .1]] * 2 + [d * .8 + [0, 0, .5]] * 2)
    return p


def pine(seed, H, crowns, lean):
    s = Sheet(seed)
    for i in range(len(s.cells)):
        for _ in range(20):
            c = s.rng.normal(.5, .17, 2); q = s.rng.uniform(.66, 1.25); [s.leaf(i, *c, a, .125 * s.rng.uniform(.7, 1.1), .010, np.array(PINE) * q * s.rng.uniform(.85, 1.12), "needle") for a in s.rng.uniform(0, 6.28, 30)]
    s.bark((158, 106, 72), .6); p = Plant(s); g = p.g; t = np.array([lean, lean * .4, H * .92]); p.tube([(0, 0, -1), (0, 0, .3), (lean * .25, 0, H * .5), t], [.34, .26, .19, .07], 7); B = [((t[0], t[1], H * .94), (1.7, 1.7, .8))]
    for k in range(crowns): a = 2.4 * k + g.uniform(0, .6); z = H * (.62 + .28 * k / crowns); r = 2.3 * (1.15 - .45 * k / crowns); c = np.array([lean * z / H + np.cos(a) * r, lean * .4 * z / H + np.sin(a) * r, z + .5]); B.append((tuple(c), (1.55, 1.55, .72))); p.tube([(lean * z / H, 0, z - .8), tuple(c - [0, 0, .3])], [.10, .04], 4, shade=.8)
    p.crown(B, 58, 1.15, range(len(s.cells)), (lean * .7, 0, H * .66), .6, .5); return p


def kiefer_a(): return pine(71, 13, 6, .9)
def kiefer_b(): return pine(72, 11.5, 7, -1.3)
def kiefer_c(): return pine(73, 14, 6, .3)


def willow(seed, H, R, pollard=False):
    s = Sheet(seed); g = s.rng
    for i in range(len(s.cells)):
        for _ in range(15):
            x = g.uniform(.12, .88); y = .97; b = g.normal(0, .06); L = g.uniform(.6, .94); s.twig(i, (x, y), (x + b, y - L), .008, (120, 108, 66))
            for t in np.linspace(.03, 1, 22): s.leaf(i, x + b * t, y - L * t, -np.pi / 2 + g.choice([-1, 1]) * g.uniform(.25, .8), .085, .022, np.array(WILLOW) * g.uniform(.75, 1.15), "oval")
    s.bark((120, 106, 84)); p = Plant(s)
    if pollard:
        # Pollard: short thick trunk, knobbly round head from years of cutting, rods all around it.
        g = p.g; z = H * .40; head = np.array([.12, 0, z + .28]); p.tube([(0, 0, -.8), (0, 0, .15), (.05, 0, z * .5), (.10, 0, z - .15), (.12, 0, z + .12), (.12, 0, z + .42), (.12, 0, z + .66), (.12, 0, z + .74)], [.74, .60, .47, .50, .70, .68, .38, .02], 9)
        for k in range(7): a = k * .9 + g.uniform(0, .4); d = np.array([np.cos(a), np.sin(a), g.uniform(-.1, .5)]); q = head + d * .50; p.tube([tuple(q - d * .25), tuple(q + d * .10), tuple(q + d * .26), tuple(q + d * .30)], [.24, .27, .17, .01], 6)
        for k in range(22):
            a = k * 2.4; e = np.sqrt((k + .5) / 22); d = np.array([np.cos(a), np.sin(a), 0]); b = head + d * .58 * e + [0, 0, .42 * np.sqrt(1 - e * e * .9)]; t = b + (d * (.25 + 1.15 * e) + [0, 0, 1.55 - .75 * e]) / 1.75 * H * .44 * g.uniform(.85, 1.12); u = t - b; p.tube([tuple(b - u * .05), tuple(b + u * .5)], [.045, .015], 3)
            w = np.array([-d[1], d[0], 0]) * .55; p.card(b + u * .56, w, -u * .5, k % 4, [d * .9 + [0, 0, .4]] * 2 + [d * .4 + [0, 0, .3]] * 2)
        return p
    p.tube([(0, 0, -1), (0, 0, .3), (.2, 0, H * .35), (.3, 0, H * .7)], [.52, .42, .34, .12], 7); B = [((0, 0, H * .74), (R * .66, R * .66, H * .20))] + [((np.cos(a) * R * .58, np.sin(a) * R * .58, H * .58), (R * .42, R * .42, H * .22)) for a in np.arange(0, 6.2, 1.05)]; limbs(p, (.2, 0, H * .36), [b[0] for b in B[1:]], .17); p.crown(B, 74, 1.45, range(4), (0, 0, H * .42), hang=True); return p


def weide_a(): return willow(81, 8.6, 4.4)
def weide_b(): return willow(82, 8.0, 4.8)
def kopfweide_a(): return willow(83, 5.6, 2.4, True)
def kopfweide_b(): return willow(84, 5.0, 2.6, True)


def bush(seed, color, H, R, n, size, leaf=(.15, .08), shape="oval", bloom=None, cnt=95, blobs=4):
    s = Sheet(seed); [s.spray(i, cnt, color, *leaf, shape) for i in range(len(s.cells))]
    if bloom:
        for i in range(len(s.cells)): [s.leaf(i, .5 + np.cos(a) * r, .5 + np.sin(a) * r, s.rng.uniform(0, 6.28), bloom[1], bloom[1] * .8, np.array(bloom[0]) * s.rng.uniform(.8, 1.15), "round") for a, r in zip(s.rng.uniform(0, 6.28, bloom[2]), .43 * np.sqrt(s.rng.uniform(0, 1, bloom[2])))]
    s.bark((96, 78, 60)); p = Plant(s); g = p.g; B = [((0, 0, H * .52), (R * .62, R * .62, H * .48))] + [((np.cos(a) * R * .5, np.sin(a) * R * .5, H * g.uniform(.3, .42)), (R * .48, R * .48, H * .40)) for a in np.arange(0, 6.2, 6.283 / (blobs - 1))]; p.crown(B, n, size, range(len(s.cells)), (0, 0, -.1 * H)); return p


def busch_a(): return bush(91, (90, 110, 54), 2.3, 1.8, 30, .62)
def busch_b(): return bush(92, (82, 98, 56), 2.0, 2.0, 32, .62, (.12, .09), "round")
def ginster_a(): return bush(93, (96, 112, 56), 1.7, 1.3, 24, .5, (.16, .02), "needle", ((224, 188, 52), .07, 60), 150)
def ginster_b(): return bush(94, (96, 112, 56), 1.5, 1.5, 24, .5, (.16, .02), "needle", ((214, 178, 50), .07, 46), 150)
def heidekraut_a(): return bush(95, (104, 104, 62), .95, 1.05, 24, .46, (.14, .02), "needle", ((172, 112, 158), .06, 210), 110)
def heidekraut_b(): return bush(96, (104, 104, 62), .85, 1.15, 24, .46, (.14, .02), "needle", ((156, 100, 148), .06, 190), 110)


def tufts(seed, draw, cards, w, h, lean=.55, r=.25, up=.8):
    """Small plant of a few cards that lean outwards."""
    s = Sheet(seed); [draw(s, i) for i in range(len(s.cells))]; s.bark((96, 78, 60)); p = Plant(s); g = p.g
    for k in range(cards): a = 6.283 * k / cards + g.uniform(-.2, .2); d = np.array([np.cos(a), np.sin(a), 0]); e = lean * g.uniform(.7, 1.3); q = (d * e + [0, 0, 1]) / np.hypot(e, 1) * h * g.uniform(.85, 1.1); p.card(d * r + q / 2 - [0, 0, .04], np.array([-d[1], d[0], 0]) * w / 2, q / 2, k % len(s.cells), [np.array([d[0] * .25, d[1] * .25, .9]) * .8] * 2 + [np.array([d[0] * .25, d[1] * .25, .95])] * 2, g.uniform() < .5)
    return p


def gras_a(): return tufts(101, lambda s, i: s.tuft(i, 46, (136, 146, 74), .022), 6, 1.3, 1.0)
def gras_b(): return tufts(102, lambda s, i: s.tuft(i, 40, (150, 148, 82), .020, tips=([(178, 160, 104)], (.10, .03), .4)), 6, 1.2, 1.1)
def totgras_a(): return tufts(103, lambda s, i: s.tuft(i, 38, (166, 154, 122), .020), 6, 1.2, 1.0)
def schilf_a(): return tufts(104, lambda s, i: s.tuft(i, 30, (136, 134, 76), .024, .45, .6, .97, ([(112, 78, 52), (138, 110, 78)], (.15, .035), .45)), 7, 1.4, 2.3, .28)
def schilf_b(): return tufts(105, lambda s, i: s.tuft(i, 30, (148, 138, 84), .024, .5, .55, .97, ([(150, 122, 86)], (.14, .035), .5)), 7, 1.5, 2.0, .3)
def blumen_a(): return tufts(106, lambda s, i: s.tuft(i, 34, (112, 132, 66), .018, .9, .4, .9, ([(222, 206, 90), (228, 224, 214), (196, 84, 74)], (.075, .075), .55)), 6, 1.4, .8, .7)
def blumen_b(): return tufts(107, lambda s, i: s.tuft(i, 34, (112, 132, 66), .018, .9, .4, .9, ([(118, 116, 186), (226, 222, 212), (176, 104, 160)], (.075, .075), .55)), 6, 1.4, .8, .7)


def fern(seed):
    def draw(s, i):
        s.twig(i, (.5, 0), (.5, .97), .02, (96, 104, 56))
        for t in np.linspace(.10, .95, 22): L = .40 * np.sin(np.pi * min(1, .16 + t * .86)) ** .8; [s.leaf(i, .5, t, np.pi / 2 - q * 1.15, L, .05, np.array((104, 126, 58)) * s.rng.uniform(.8, 1.15), "oval") for q in (-1, 1)]
    return tufts(seed, draw, 8, .75, 1.25, 1.15, .06)


def farn_a(): return fern(111)
def farn_b(): return fern(112)


def dead(seed, H, R, depth=4, r0=.34, color=(170, 160, 146)):
    """Bare tree: branches fork until they are thin."""
    s = Sheet(seed); s.bark(color, .5); p = Plant(s); g = p.g
    def grow(b, d, l, r, k):
        m = b + d * l * .5 + g.normal(0, .07, 3) * l; e = b + d * l + g.normal(0, .06, 3) * l; p.tube([b, m, e], [r, r * .8, r * .5], 6 if k == depth else 4 if k > 1 else 3)
        if k:
            n = 4 if k == depth else 3 if k > 1 else 2
            for i in range(n): a = g.uniform(0, 6.28) if k < depth else 2.1 * i + g.uniform(-.4, .4); o = np.array([np.cos(a), np.sin(a), g.uniform(-.1, .55)]); q = d * .62 + o * g.uniform(.55, .9); q[2] = max(q[2], -.05); q /= np.linalg.norm(q); grow(e if i else b + d * l * .85, q, l * g.uniform(.58, .78), r * .56, k - 1)
    p.tube([(0, 0, -H * .1), (0, 0, H * .01)], [r0 * 1.6, r0 * 1.15], 6); grow(np.array([0, 0, 0.]), np.array([.06, .02, 1.]), H * .34, r0 * 1.1, depth); return p


def toteiche_a(): return dead(121, 10.5, 4, 3)
def toteiche_b(): return dead(122, 9.5, 4, 3)
def totbusch_a(): return dead(123, 2.0, 1, 2, .06, (128, 112, 96))


def log(seed, color, L, r, stubs, moss=True):
    s = Sheet(seed); s.bark(color); 
    if moss: x0 = 512 * 3 - s.bw; n = s.rng.normal(0, 1, (9, 6)).astype(np.float32); import cv2; n = np.clip(cv2.resize(n, (s.bw, int(1536 * s.top)), interpolation=cv2.INTER_CUBIC) - .4, 0, .8)[..., None]; q = s.a[:n.shape[0], x0:, :3]; q[:] = q * (1 - n) + np.array([92, 108, 54], np.float32) * n
    p = Plant(s); g = p.g; p.tube([(-L / 2, 0, r * .7), (0, g.uniform(-.2, .2), r * .75), (L / 2, 0, r * .55)], [r, r * .92, r * .7], 8, 2)
    for k in range(stubs): x = g.uniform(-.2, .45) * L; a = g.uniform(-1.2, 1.2); p.tube([(x, 0, r * .7), (x + .3, np.sin(a) * .9, r * .7 + np.cos(a) * .9)], [r * .3, r * .15], 4, True)
    return p


def stamm_a(): return log(131, (122, 100, 78), 4.6, .38, 3)
def stamm_b(): return log(132, (112, 96, 78), 4.0, .42, 2)
def totstamm_a(): return log(133, (128, 122, 116), 4.4, .36, 4, False)


def stumpf_a():
    s = Sheet(134); s.bark((116, 94, 72), rings=(178, 146, 104)); p = Plant(s); p.tube([(0, 0, -.5), (0, 0, .1), (0, 0, .75)], [.72, .58, .46], 9, True); [p.tube([(np.cos(a) * .3, np.sin(a) * .3, .22), (np.cos(a) * 1.0, np.sin(a) * 1.0, -.25)], [.17, .07], 4) for a in (0, 1.2, 2.6, 3.7, 5)]; return p
