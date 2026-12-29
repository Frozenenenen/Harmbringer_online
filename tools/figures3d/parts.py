"""The bony parts and the ornaments of the lich."""
import numpy as np
from lib import _rng
from lib import *

def skull_clay(h=.10, jaw_open=.35, seed=1, teeth=True):
    """Human skull in centimetres (front -y); scale it when meshing."""
    s = Clay((-9.5, -11.5, -13), (9.5, 12, 12), h); S = (-1, 1); j = jaw_open
    s.ell((0, 1.8, 3.6), (7.1, 8.9, 6.9)); s.ell((0, -3.6, 3.9), (5.9, 4.3, 4.6), 2.); s.ell((0, 6.5, .8), (5.2, 4.2, 4.2), 2.)
    for x in S:
        s.ell((x * 5.9, 1.4, -1.8), (1.3, 1.9, 2.6), 1.2)                                                          # mastoid
        s.cap((x * .9, -7.55, 1.0), (x * 3.4, -7.75, 1.95), .62, .78, .8); s.cap((x * 3.4, -7.75, 1.95), (x * 5.7, -5.7, .7), .78, .60, .8)   # brow
        s.cap((x * 5.7, -5.7, .7), (x * 5.6, -5.6, -2.2), .62, .8, .6)                                            # outer rim of the socket
        s.cap((x * 5.5, -5.6, -2.5), (x * 2.4, -7.4, -3.4), 1.05, .85, .9)                                        # cheekbone
        s.cap((x * 5.7, -5.2, -2.6), (x * 7.0, -1.6, -2.2), .75, .48, .5); s.cap((x * 7.0, -1.6, -2.2), (x * 6.6, 1.2, -1.7), .48, .5, .5)    # arch
        s.cap((x * 1.35, -8.0, -1.2), (x * 1.75, -8.0, -4.6), .55, .7, .6)
    s.ell((0, -5.4, -4.6), (3.5, 3.1, 2.6), 1.1); s.cap((0, -7.7, 1.2), (0, -9.35, -1.5), .55, .62, .55)
    for x in S:
        s.ell((x * 3.15, -8.0, -.75), (2.15, 3.6, 1.85), .5, True, rot(0, x * 12, 0)); s.ell((x * 3.0, -5.6, -.7), (1.7, 3.0, 1.5), .6, True)      # eye sockets
        s.ell((x * .72, -9.0, -3.1), (.80, 2.6, 1.35), .25, True, rot(0, x * -14, 0))                                                                # nose
        s.ell((x * 8.6, -2.8, .9), (2.0, 4.2, 3.6), 1.4, True); s.ell((x * 5.7, -4.6, -5.6), (1.9, 3.6, 2.4), .8, True)                            # temples, hollow cheeks
    s.ell((0, -.6, -1.6), (4.6, 4.6, 4.2), .6); s.ell((0, -4.2, -5.2), (2.7, 3.0, 3.2), .6)                      # solid behind the holes
    s.cap((0, -10.2, -2.0), (0, -10.4, -4.3), .16, .16, .1)                                                         # nasal septum stays as a thin wall
    # lower jaw
    J = lambda y, z: (y, z - j)
    ch = Clay((-9.5, -11.5, -13), (9.5, 12, 12), h)
    ch.ell((0, *J(-7.3, -9.9)), (1.9, 1.25, 1.35), .6); ch.cap((-1.0, *J(-8.2, -10.5)), (1.0, *J(-8.2, -10.5)), .58, .58, .5)
    for x in S:
        ch.chain([(x * 1.0, *J(-7.7, -9.9)), (x * 2.9, *J(-6.6, -9.7)), (x * 4.3, *J(-3.6, -9.2)), (x * 5.05, *J(-.6, -8.0))], [.80, .68, .62, .70], .5); ch.chain([(x * 1.0, *J(-7.6, -8.9)), (x * 2.85, *J(-6.4, -8.75)), (x * 4.15, *J(-3.6, -8.3)), (x * 5.0, *J(-.8, -7.0))], [.72, .66, .60, .60], .7)
        ch.cap((x * 5.05, *J(-.6, -7.8)), (x * 5.9, .5, -2.4), .68, .5, .7); ch.cap((x * 4.9, *J(-2.0, -7.6)), (x * 5.6, -2.4, -2.8), .60, .36, .7); ch.ell((x * 5.3, *J(-1.0, -5.6)), (.42, 1.7, 2.4), .6)
    ch.ell((0, *J(-2.4, -9.4)), (2.5, 3.6, 2.6), .5, True); ch.ell((0, *J(-3.0, -9.0)), (2.6, 3.2, 1.2), .4)
    if teeth:
        def row(c, z, up, n, w, r):
            for i in range(n):
                a = (i - (n - 1) / 2) / ((n - 1) / 2); x = a * w; y = -8.75 + 3.0 * abs(a) ** 2.1; yaw = -np.degrees(np.arctan2(6.3 * abs(a) ** 1.1 * np.sign(a), w)); g = 1 - .22 * abs(a) + .1 * ((i * 7 + seed) % 3 - 1)
                c.box((x, y, z), (r * .62, .22, .52 * g), .20, .05, False, rot(6 * up, 0, -yaw)); c.cap((x, y + .15, z + up * .5), (x * .96, y + .75, z + up * 1.9), .36, .22, .25)   # tooth, root
                m = x + w / (n - 1) * .98; c.cap((m, y - .15, z + up * .85), (m * .97, y + .15, z + up * 2.0), .10, .06, .12, True)
        row(s, -6.75, 1, 10, 3.0, .33); row(ch, -8.05 - j, -1, 10, 2.75, .30)
        s.box((0, -6.6, -8.4), (4.6, 3.0, .75), .1, .2, True)
        for t in (2 + seed, ): s.box((-.33 + .66 * (t % 5 - 2), -9.0, -7.3), (.36, .9, .45), .02, .05, True)       # a missing tooth
    s.D = np.minimum(s.D, ch.D)
    # sutures and cracks
    q = _rng.normal(0, .22, (60, 3))
    P = [(np.sin(a) * 7.4, -.6 + 1.0 * np.cos(a * 3) * .4, 3.6 + np.cos(a) * 7.2) for a in np.linspace(-1.35, 1.35, 26)]; s.chain([V(*p) + V(*q[i]) for i, p in enumerate(P)], .10, .1, True)
    P = [(.0, y, 3.6 + 6.95 * np.sqrt(max(0, 1 - ((y - 1.8) / 8.9) ** 2))) for y in np.linspace(-.6, 9.6, 18)]; s.chain([V(*p) + V(*q[30 + i]) * 1.2 for i, p in enumerate(P)], .09, .1, True)
    c = [(2.2, -7.6, 3.6), (2.6, -7.2, 4.7), (2.3, -6.6, 5.9), (3.1, -5.8, 6.9), (3.0, -4.9, 7.9)]; s.chain(c, [.05, .12, .13, .11, .05], .05, True); s.chain([c[2], (1.2, -6.7, 6.4), (.7, -6.3, 7.2)], [.1, .08, .03], .05, True)
    s.rough((.55, .10, seed), (3.2, .028, seed + 9), band=.6)
    return s

def crown(mat, c, rx, ry, R=None, h=.0011, H=.150, low=.62):
    """Iron crown: band with beads and stones, eight tall leaves, eight small thorns between them."""
    m = rx + .035; s = Clay((-m, -m, -.03), (m, m, H + .03), h)
    def f(P):
        x, y, z = P[..., 0], P[..., 1], P[..., 2]; z = np.where(z > .0305, .0305 + (z - .0305) / low, z); fl = 1 + .9 * np.clip(z, 0, 1); a = np.arctan2(y / ry, x / rx); rr = np.hypot(x / rx, y / ry); r0 = (rx + ry) / 2; d = np.abs((rr - fl) * r0) - .0052
        u = ((a / (2 * np.pi) * 8 + .0) % 1 - .5) * (2 * np.pi * r0 / 8); v = ((a / (2 * np.pi) * 8 + .5) % 1 - .5) * (2 * np.pi * r0 / 8)
        chip = .006 * np.sin(np.round(a * 8 / 2 / np.pi) * 2.4)
        band = np.abs(z - .012) - .019
        def leaf(u, z0, z1, w): t = np.clip((z - z0) / (z1 - z0), 0, 1); return np.maximum(np.abs(u) - w * (1 - t) ** .62 * (.62 + .55 * np.sin(t * np.pi * 1.0 + .5) ** 2) - .0008, z - z1)
        big = leaf(u, .025, .118 + chip, .0195); lobe = np.hypot((np.abs(u) - .0165) , (z - .060)) - .0075; ball = np.hypot(u, z - .118 - chip) - .0062; small = leaf(v, .025, .072, .010); sb = np.hypot(v, z - .073) - .0045
        hole = np.hypot(u, (z - .055) * .62) - .0050
        flat = np.minimum.reduce([band, np.maximum(np.minimum(big, lobe), -hole), ball, small, sb])
        rib = -.0016 * np.exp(-(u / .0022) ** 2) * (z > .064) * (z < .11)
        return np.maximum(flat * .85, d + rib)
    s.fn((-m, -m, -.02), (m, m, H + .02), f)
    fl = lambda z: 1 + .9 * max(z, 0)
    for z, r in ((-.0065, .0030), (.0305, .0030)): s.ring((0, 0, z), rx * fl(z) + .0025, ry * fl(z) + .0025, r, .001)
    for i in range(64): a = i / 64 * 2 * np.pi; s.ell(((rx + .005) * np.cos(a), (ry + .005) * np.sin(a), .0235), (.0026,) * 3, .0006); s.ell(((rx + .005) * np.cos(a), (ry + .005) * np.sin(a), .0005), (.0026,) * 3, .0006)
    for i in range(16):
        a = (i + .0) / 16 * 2 * np.pi; o = V(np.cos(a) * (rx + .0065), np.sin(a) * (ry + .0065), .012); Q = rot(0, 0, np.degrees(a))
        if i % 2 == 0: s.ell(o, (.0060, .0095, .0072), .0008, False, Q); s.ring((0, 0, 0), 0, 0, 0) if False else None
        else: s.box(o, (.0025, .0050, .0050), .001, .0008, False, Q @ rot(45))
    for i in range(8): a = (i + .5) / 8 * 2 * np.pi; f0 = fl(.118); s.ell((np.cos(a) * rx * f0, np.sin(a) * ry * f0, .0305 + (.0875 + .006 * np.sin(np.round(a * 8 / 2 / np.pi) * 2.4)) * low), (.0066,) * 3, .001)
    s.rough((60, .0009, 3), (260, .00035, 5), band=.004); return s.mesh('Krone', mat, (R if R is not None else np.eye(3), 1., c))

def curl(k, base, pts, r, tip=True):
    """One finger: phalanges with thick joints, the last one ends in a claw."""
    P = [base, *pts]
    for i in range(len(P) - 1):
        q = 1 - .12 * i
        if i == len(P) - 2 and tip: k.cap(P[i], P[i + 1], r * q * 1.0, r * .22, r * .5); k.ell(P[i], (r * q * 1.2,) * 3, r * .6)
        else: k.bone(P[i], P[i + 1], r * q, bk=r * .6, knob=1.22)

def hand_staff(mat, S, wrist, h=.0011, r=.0098, rs=.021):
    """Right hand closed around the staff (vertical, axis S, radius rs)."""
    S, W = V(*S), V(*wrist); k = Clay(np.minimum(S, W) - .10, np.maximum(S, W) + .10, h); d = W - S; a0 = np.arctan2(d[1], d[0]); at = lambda a, z, q: S + V(np.cos(a) * q, np.sin(a) * q, z)
    side = 1                                                                # fingers run around the front of the staff
    k.ell(W, (.020, .020, .016), .008); [k.ell(W + V(*o), (.0105,) * 3, .003) for o in ((-.008, -.012, .010), (.006, -.012, .002), (-.006, -.010, -.010), (.012, .004, .010), (.010, .004, -.010))]
    for i in range(4):
        z = .038 - i * .0245 + (.002 if i == 1 else 0); kn = at(a0 - .75 * side, z * 1.02, rs + .030); k.bone(W + V(0, 0, z * .45), kn, r * .86, bk=r * .5, knob=1.25)
        A = [a0 - .75 - s for s in ((.98, 1.9, 2.75))]; curl(k, kn, [at(a, z - .004 * n, rs + q) for n, (a, q) in enumerate(zip(A, (.0125, .0105, .0105)))], r * (1 if i < 3 else .85))
    t0 = at(a0 + .7, .030, rs + .022); k.bone(W + V(0, 0, .012), t0, r, bk=r * .5); curl(k, t0, [at(a0 + 1.6, .044, rs + .013), at(a0 + 2.45, .046, rs + .010)], r * 1.08)
    k.rough((220, .0007, 2), band=.005); return k.mesh('HandStab', mat)

def hand_open(mat, wrist, d, n, h=.0011, r=.0098, flip=1):
    """Left hand, half open claw. d = direction of the fingers, n = back of the hand."""
    W, d, n = V(*wrist), V(*d), V(*n); d /= np.linalg.norm(d); n = n - d * (n @ d); n /= np.linalg.norm(n); x = np.cross(d, n) * flip; k = Clay(W - .20, W + .20, h); at = lambda a, b, c: W + x * a + d * b + n * c
    k.ell(W, (.021, .020, .018), .008); [k.ell(at(*o), (.0105,) * 3, .003) for o in ((-.014, .010, .006), (0, .013, .009), (.013, .010, .006), (-.008, .0, .008), (.009, .0, .008))]
    L = (.94, 1.04, 1.0, .84)
    for i in range(4):
        a = (i - 1.4) * .021; kn = at(a * 1.12, .078 * L[i], .010 - .003 * abs(i - 1)); k.bone(at(a * .62, .012, .004), kn, r * .86, bk=r * .5, knob=1.28); c = (.35, .75, 1.25)[0] + .12 * i; b = np.array([.043, .030, .030]) * L[i]; p = V(0, 0, 0); pts = []; ang = c * .55
        for m in range(3): ang += (.18, .62, .48)[m]; p = p + V(a * .16 * (m == 0), np.cos(ang) * b[m], -np.sin(ang) * b[m]); pts.append(kn + x * p[0] + d * p[1] + n * p[2])
        curl(k, kn, pts, r * (1 if i < 3 else .86))
    t0 = at(-.040, .036, -.006); k.bone(at(-.014, .006, .0), t0, r * .95, bk=r * .5); curl(k, t0, [at(-.052, .066, -.020), at(-.044, .092, -.036)], r * 1.05)
    k.rough((220, .0007, 4), band=.005); return k.mesh('HandOffen', mat)

def torso(mat, h=.0021):
    """Ribs, breastbone, collarbones, spine and neck over a dark shrunken body."""
    s = Clay((-.30, -.20, .98), (.30, .22, 1.80), h); s.ell((0, .015, 1.40), (.142, .098, .22)); s.ell((0, .02, 1.13), (.115, .085, .17), .05); s.rough((26, .006, 3), band=.02)
    for i in range(11):                                                    # ribs, each a bow from the spine to the breastbone
        z = 1.565 - i * .0335; w = .118 + .050 * np.sin(min(1, i / 6) * np.pi / 2) - .012 * max(0, i - 7); de = .092 + .022 * np.sin(min(1, i / 6) * np.pi / 2); end = .5 * np.pi - (.10 if i < 7 else .16 + (i - 6) * .19)
        for x in (-1, 1):
            P = []
            for t in np.linspace(-.5 * np.pi, end, 15): P.append(V(x * np.cos(t) * w, -np.sin(t) * de + .012, z - .034 * (t + .5 * np.pi) / np.pi * (1.1 if i < 7 else .6) - .013 * np.cos(t)))
            s.chain(P, np.interp(np.arange(15), [0, 7, 14], [.0085, .0098, .0085 if i < 7 else .005]), .0035)
    s.chain([V(0, -.108, 1.535), V(0, -.113, 1.49), V(0, -.113, 1.44), V(0, -.112, 1.40)], [.015, .0115, .0145, .012], .008); [s.ell((0, -.124, 1.52 - i * .028), (.011, .004, .0035), .003, True) for i in range(5)]; s.box((0, -.106, 1.545), (.026, .004, .014), .006, .008); s.ell((0, -.110, 1.375), (.009, .006, .020), .006)
    for i in range(5): s.ring((0, -.1135, 1.41 + i * .028), .0085, .0035, .0022, .001)
    for x in (-1, 1): s.chain([V(x * .02, -.100, 1.560), V(x * .085, -.098, 1.582), V(x * .16, -.052, 1.592), V(x * .235, -.012, 1.600)], [.0135, .0100, .0105, .0145], .006)
    for i in range(7): z = 1.585 + i * .027; y = -.005 - .004 * i; s.ell((0, y, z), (.030, .027, .0105), .003); s.cap((0, y + .02, z), (0, y + .052, z - .008), .008, .005, .004); [s.cap((0, y, z), (x * .043, y + .008, z - .003), .008, .0055, .004) for x in (-1, 1)]
    s.rough((90, .0016, 6), (300, .0006, 8), band=.01); return s.mesh('Rumpf', mat)

def belt(mat, z=1.115, rx=.148, ry=.118, cy=.012, h=.0013):
    s = Clay((-.20, -.17, z - .06), (.20, .16, z + .06), h)
    def f(P): q = P - V(0, cy, z); r = np.hypot(q[..., 0] / rx, q[..., 1] / ry); return np.maximum(np.abs((r - 1) * .5 * (rx + ry)) - .0055, np.abs(q[..., 2] + .008 * np.cos(np.arctan2(q[..., 1], q[..., 0]) + np.pi / 2)) - .025)
    s.fn((-.17, -.14, z - .04), (.17, .15, z + .04), f)
    for dz in (-.023, .023): s.chain([V(np.cos(a) * (rx + .004), cy + np.sin(a) * (ry + .004), z + dz - .008 * np.cos(a + np.pi / 2)) for a in np.linspace(0, 2 * np.pi, 73)], .0036, .001)
    for i in range(26):
        a = i / 26 * 2 * np.pi + .12; o = V(np.cos(a) * (rx + .006), cy + np.sin(a) * (ry + .006), z - .008 * np.cos(a + np.pi / 2)); Q = rot(0, 0, np.degrees(a)); s.box(o, (.0025, .0075, .0075), .001, .001, False, Q @ rot(45)); s.ell(o + V(np.cos(a), np.sin(a), 0) * .004, (.0034,) * 3, .001)
    s.ell((0, cy - ry - .010, z - .008), (.040, .012, .036), .003); s.ring((0, 0, 0), .001, .001, .0001) if False else None
    s.chain([V(np.cos(a) * .039, cy - ry - .018, z - .008 + np.sin(a) * .035) for a in np.linspace(0, 2 * np.pi, 33)], .0045, .001)
    for i in range(14): a = i / 14 * 2 * np.pi; s.ell((np.cos(a) * .0335, cy - ry - .0215, z - .008 + np.sin(a) * .030), (.0028,) * 3, .0008)
    s.rough((180, .0006, 3), band=.004); return s.mesh('Guertel', mat)

def staff(mat, x, y, top=1.93, h=.0016):
    """Shaft of gnarled bone wood with a wound band, rings, and a head of vertebrae with four claws that carry a skull."""
    s = Clay((x - .10, y - .10, .02), (x + .10, y + .10, top + .16), h)
    s.cap((x, y, .06), (x, y, top), .0185, .0175)
    for t in range(3): a0 = t * 2.1; s.chain([V(x + np.cos(a0 + z * 9) * .0125, y + np.sin(a0 + z * 9) * .0125, z) for z in np.linspace(.08, top - .02, 90)], .0085, .003)
    s.chain([V(x + np.cos(z * 55) * .0215, y + np.sin(z * 55) * .0215, z) for z in np.linspace(1.44, 1.72, 220)], .0033, .001)                # leather winding above the hand
    for z, r in ((.075, .030), (.10, .025), (1.06, .024), (1.085, .027), (1.11, .024), (1.735, .027), (1.755, .031), (1.775, .026)): s.ring((x, y, z), .013, .013, r - .013, .002, squash=.75)
    for i in range(12): a = i / 12 * 2 * np.pi; s.ell((x + np.cos(a) * .0315, y + np.sin(a) * .0315, 1.755), (.0045,) * 3, .001); s.ell((x + np.cos(a) * .028, y + np.sin(a) * .028, 1.085), (.004,) * 3, .001)
    for i in range(5):
        z = 1.80 + i * .030; q = 1 + .10 * i; s.ell((x, y, z), (.026 * q, .024 * q, .0125), .004)
        for t in range(3): a = t * 2.094 + i * .35 - 1.57; s.cap((x, y, z), (x + np.cos(a) * .046 * q, y + np.sin(a) * .046 * q, z - .012), .0095, .0045, .004)
    for t in range(4):                                                      # claws
        a = t * np.pi / 2 + .78; P = [V(x + np.cos(a) * r, y + np.sin(a) * r, z) for r, z in ((.022, top - .02), (.052, top + .000), (.066, top + .036), (.062, top + .075), (.050, top + .100))]; s.chain(P, [.013, .0125, .0105, .0085, .003], .006); s.ell(P[1], (.0155,) * 3, .005); s.ell(P[2], (.0135,) * 3, .004)
    s.rough((45, .0022, 12), (170, .0009, 14), band=.008); return s.mesh('Stab', mat)

RUNES = {'H': [(0, 0, 0, 1), (1, 0, 1, 1), (0, .65, 1, .35)], 'A': [(0, 0, 0, 1), (0, 1, .7, .7), (0, .7, .7, .4)], 'R': [(0, 0, 0, 1), (0, 1, .6, .75), (.6, .75, 0, .5), (0, .5, .7, 0)], 'M': [(0, 0, 0, 1), (1, 0, 1, 1), (0, 1, 1, .6), (1, 1, 0, .6)],
         'B': [(0, 0, 0, 1), (0, 1, .6, .75), (.6, .75, 0, .5), (0, .5, .6, .25), (.6, .25, 0, 0)], 'I': [(.4, 0, .4, 1)], 'N': [(.5, .15, 1, .5), (1, .5, .5, .85), (.5, .85, 0, .5), (0, .5, .5, .15)]}
def base(mat, r=.545, h=.0026):
    """Round plinth: his true name in runes on the rim, broken grave slabs, stones and bones on top."""
    s = Clay((-r - .03, -r - .03, -.01), (r + .03, r + .03, .16), h)
    def disc(P): q = np.hypot(P[..., 0], P[..., 1]); d = np.stack([q - (r - .006), np.abs(P[..., 2] - .026) - .020], -1); return np.linalg.norm(np.maximum(d, 0), axis=-1) + np.minimum(d.max(-1), 0) - .006
    s.fn((-r, -r, 0), (r, r, .055), disc); t = np.linspace(0, 2 * np.pi, 121); s.chain([V(np.cos(a) * r, np.sin(a) * r, .047) for a in t], .0042, .002); s.chain([V(np.cos(a) * r, np.sin(a) * r, .006) for a in t], .0042, .002)
    word = 'HARAMBRINARI'; n = len(word); step = .078
    for i, c in enumerate(word * 2):
        a0 = -np.pi / 2 + (i % n - (n - 1) / 2) * step / r * 1.02 + (np.pi if i >= n else 0)
        for x0, z0, x1, z1 in RUNES[c]: P = [V(np.cos(a0 + (x - .5) * .034 / r) * (r + .001), np.sin(a0 + (x - .5) * .034 / r) * (r + .001), .012 + z * .029) for x, z in ((x0, z0), (x1, z1))]; s.cap(P[0], P[1], .0050, .0050, .001, True)
    g = np.random.default_rng(5)
    for i in range(46):
        a, q = g.random() * 2 * np.pi, (r - .055) * np.sqrt(g.random()); w = .035 + g.random() * .055; s.box((np.cos(a) * q, np.sin(a) * q, .044 + g.random() * .016), (w, w * (.6 + g.random() * .4), .013), .004, .003, False, rot(g.normal(0, 7), g.normal(0, 7), g.random() * 180))
    for i in range(70): a, q = g.random() * 2 * np.pi, (r - .03) * (1 - .45 * g.random() ** 2); w = .007 + .018 * g.random() ** 2; s.ell((np.cos(a) * q, np.sin(a) * q, .056), (w, w * .8, w * .65), .004, False, rot(g.random() * 40, 0, g.random() * 180))
    for (x, y, a, l) in ((-.17, -.375, 20, .15), (.33, -.23, 75, .12), (-.30, -.30, -50, .11)): d = V(np.cos(np.radians(a)), np.sin(np.radians(a)), .06) * l / 2; c = V(x, y, .072); s.bone(c - d, c + d, .0085, bk=.006, knob=1.6)
    s.rough((22, .004, 2), (75, .0013, 4), (240, .0006, 6), band=.02)
    lim = lambda P: r + .0045 - np.hypot(P[..., 0], P[..., 1]); s.fn((-r - .03, -r - .03, -.01), (r + .03, r + .03, .16), lambda P: lim(P), 0, True); return s.mesh('Sockel', mat)

def amulet(mat, c=(0, -.139, 1.462), r=.030, h=.0008):
    """The phylactery sign: a Bronze Age sun disc with spirals on a chain."""
    c = V(*c); s = Clay(c - V(.13, .05, .05), c + V(.13, .16, .21), h); Q = rot(-8); at = lambda x, z, y=0: c + Q @ V(x, y, z)
    s.fn(c - .04, c + .04, lambda P: (lambda q: np.maximum(np.hypot(q[..., 0], q[..., 2]) - r, np.abs(q[..., 1]) - .0035))((P - c) @ Q)); ring = lambda q, w, y=-.0045, n=49: s.chain([at(np.cos(a) * q, np.sin(a) * q, y) for a in np.linspace(0, 2 * np.pi, n)], w, .0006)
    ring(r, .0028); ring(r * .52, .0016)
    for i in range(24): a = i / 24 * 2 * np.pi; s.ell(at(np.cos(a) * r * .90, np.sin(a) * r * .90, -.0040), (.0013,) * 3, .0004)
    for i in range(8): a = i / 8 * 2 * np.pi; o = V(np.cos(a), 0, np.sin(a)) * r * .71; s.chain([at(o[0] + np.cos(t + a) * .00062 * t, o[2] + np.sin(t + a) * .00062 * t, -.0042) for t in np.linspace(.3, 7.6, 30)], .0009, .0002)
    s.ell(at(0, 0, -.004), (r * .30, .006, r * .30), .0008); [s.cap(at(np.cos(a) * r * .33, np.sin(a) * r * .33, -.004), at(np.cos(a) * r * .48, np.sin(a) * r * .48, -.004), .0014, .0006, .0004) for a in np.arange(12) / 12 * 2 * np.pi]
    for x in (-1, 1):
        P = [c + V(x * a, b, z) for a, b, z in ((.004, -.001, .034), (.030, .004, .066), (.062, .020, .106), (.088, .048, .150), (.100, .09, .185))]; P = np.array(P); t = np.linspace(0, 4, 27); L = np.stack([np.interp(t, range(5), P[:, k]) for k in range(3)], 1)
        for i in range(26): m, d = (L[i] + L[i + 1]) / 2, L[i + 1] - L[i]; (s.ell(m, (.0052, .0030, .0036), .0005) if i % 2 else s.ell(m, (.0032, .0032, .0052), .0005))
    s.ring(c + V(0, -.001, .034), .005, .004, .0016, .0004); return s.mesh('Amulett', mat)
