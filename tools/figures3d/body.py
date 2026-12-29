"""Bones and poses. A pose is a dict of joints; arms and legs follow the hands and feet."""
import numpy as np
from kit import *
from parts import skull_clay, curl
S2 = (-1, 1)
def ik(a, b, l1, l2, pole):
    """Middle joint between a and b; b is pulled in if it is out of reach."""
    a, b, pole = (np.asarray(x, float) for x in (a, b, pole)); d = b - a; L = np.linalg.norm(d); u = d / L
    if L > (l1 + l2) * .995: b = a + u * (l1 + l2) * .995; L = (l1 + l2) * .995
    x = (l1 ** 2 - l2 ** 2 + L ** 2) / (2 * L); p = pole - u * (pole @ u); p /= np.linalg.norm(p) + 1e-9; return a + u * x + p * np.sqrt(max(0, l1 ** 2 - x ** 2)), b

def ribs():
    """Rib cage with breastbone, collarbones, shoulder blades, spine and neck; middle of the chest at 0, shoulders at (+-.215, .01, .19)."""
    s = Clay((-.27, -.17, -.34), (.27, .17, .42), .0026)
    for i in range(10):
        z = .160 - i * .0375; w = .108 + .052 * np.sin(min(1, i / 5) * np.pi / 2) - .013 * max(0, i - 6); de = .086 + .026 * np.sin(min(1, i / 5) * np.pi / 2); end = .5 * np.pi - (.10 if i < 6 else .16 + (i - 5) * .20)
        for x in S2:
            P = [V(x * np.cos(t) * w, -np.sin(t) * de + .010, z - .036 * (t + .5 * np.pi) / np.pi * (1.1 if i < 6 else .6) - .014 * np.cos(t)) for t in np.linspace(-.5 * np.pi, end, 15)]; s.chain(P, np.interp(np.arange(15), [0, 7, 14], [.0128, .0158, .0138 if i < 6 else .0085]), .004)
    s.chain([V(0, -.106, .135), V(0, -.112, .09), V(0, -.112, .03), V(0, -.110, -.02)], [.020, .0145, .0175, .012], .008); s.ell((0, -.108, -.045), (.009, .006, .018), .006)
    for x in S2:
        s.chain([V(x * .022, -.100, .160), V(x * .085, -.100, .183), V(x * .15, -.055, .192), V(x * .215, -.012, .198)], [.018, .0138, .0142, .0185], .006); s.ell((x * .205, .012, .185), (.026, .026, .024), .010)
        s.ell((x * .115, .112, .06), (.062, .010, .085), .012, False, rot(0, x * -14, x * 14)); s.chain([V(x * .06, .128, .115), V(x * .13, .118, .165), V(x * .200, .045, .195)], [.0085, .010, .012], .008)
    for i in range(20): z = -.323 + i * .0365; y = .088 - .085 * smooth(.10, .36, z) + (.030 * smooth(-.05, -.25, z) * -1); s.ell((0, y, z), (.039, .034, .0160), .003); s.cap((0, y + .022, z), (0, y + .054, z - .012), .0095, .0055, .004); [s.cap((0, y, z), (x * .052, y + .008, z - .003), .0095, .0055, .004) for x in S2]
    s.chain([V(0, .088 - .085 * smooth(.10, .36, z) - .030 * smooth(-.05, -.25, z), z) for z in np.linspace(-.325, .38, 24)], .0185, .003); s.rough((90, .0014, 6), (300, .0005, 8), band=.012); return s
def ribs_far():
    """Few triangles: ribs, breastbone, collarbones, shoulder blades and spine as simple tubes."""
    L = []
    for i in range(10):
        z = .160 - i * .0375; w = .108 + .052 * np.sin(min(1, i / 5) * np.pi / 2) - .013 * max(0, i - 6); de = .086 + .026 * np.sin(min(1, i / 5) * np.pi / 2); end = .5 * np.pi - (.05 if i < 6 else .16 + (i - 5) * .20)
        for x in S2: L.append(([V(x * np.cos(t) * w, -np.sin(t) * de + .010, z - .036 * (t + .5 * np.pi) / np.pi - .014 * np.cos(t)) for t in np.linspace(-.5 * np.pi, end, 5)], .0155, 3))
    for x in S2: L += [([V(x * .022, -.100, .160), V(x * .15, -.055, .192), V(x * .215, -.012, .198)], .0145, 3), ([V(x * .06, .128, .125), V(x * .115, .118, -.03)], [.045, .018], 3), ([V(x * .06, .128, .115), V(x * .200, .045, .195)], .013, 3)]
    L += [([V(0, -.106, .15), V(0, -.112, -.04)], .018, 3), ([V(0, .088 - .085 * smooth(.10, .36, z) - .030 * smooth(-.05, -.25, z), z) for z in np.linspace(-.335, .38, 6)], .030, 4)]; return tubes(L)
def pelvis():
    """Hip bone, hip joints at (+-.085, 0, 0)."""
    s = Clay((-.18, -.12, -.12), (.18, .12, .15), .0024)
    for x in S2:
        s.ell((x * .098, .010, .068), (.066, .016, .070), .010, False, rot(-16, x * -20, x * 34)); s.chain([V(x * .150, -.040, .095), V(x * .140, .010, .128), V(x * .085, .058, .125)], [.012, .013, .013], .010); s.ell((x * .092, 0, .004), (.034, .032, .034), .012); s.ell((x * .104, -.004, 0), (.024, .024, .024), .006, True)
        s.chain([V(x * .078, -.018, .000), V(x * .040, -.060, -.018), V(x * .008, -.066, -.024)], [.016, .013, .014], .008); s.chain([V(x * .080, .012, -.018), V(x * .066, .020, -.070), V(x * .036, -.020, -.066), V(x * .012, -.056, -.040)], [.015, .017, .012, .012], .008)
    s.ell((0, .062, .070), (.045, .022, .060), .014); s.cap((0, .066, .03), (0, .052, -.045), .018, .008, .010); s.ell((0, .046, .125), (.032, .026, .018), .006); [s.ell((x * .017, .046, .095 - i * .028), (.0045,) * 3, .003, True) for i in range(3) for x in S2]
    s.rough((60, .002, 2), (240, .0006, 3), band=.012); return s
def long_bone(L, r, kind):
    """Bone along -z from the upper joint (0) to the lower joint (-L)."""
    m = r * 3.4; s = Clay((-m, -m, -L - m), (m, m, m), .0021)
    if kind == 'femur': s.ell((0, 0, 0), (r * 1.55,) * 3, r * .5); s.cap((0, 0, 0), (r * .9, 0, -r * 2.2), r * .95, r * 1.0, r); s.ell((r * 1.5, 0, -r * 1.4), (r * 1.15, r * 1.1, r * 1.5), r); s.cap((r * .9, 0, -r * 2.2), (0, -r * .35, -L * .5), r * 1.0, r * .82, r); s.cap((0, -r * .35, -L * .5), (0, 0, -L + r * 2), r * .82, r * 1.05, r); [s.ell((x * r * .85, r * .15, -L + r * .5), (r * 1.05, r * 1.5, r * 1.35), r * .7) for x in S2]; s.ell((0, -r * 1.5, -L + r * .4), (r * .95, r * .55, r * 1.05), r * .3)
    elif kind == 'tibia': [s.ell((x * r * .9, 0, -r * .5), (r * 1.15, r * 1.25, r * .85), r * .7) for x in S2]; s.cap((0, 0, -r), (0, -r * .3, -L * .45), r * 1.15, r * .85, r); s.cap((0, -r * .3, -L * .45), (0, 0, -L), r * .85, r * .95, r); s.ell((r * -.8, 0, -L + r * .1), (r * .7, r * .9, r * 1.2), r * .6); s.chain([V(r * 2.05, r * .5, -r * 1.2), V(r * 1.95, r * .5, -L * .5), V(r * 1.45, r * .2, -L + r * .1)], [r * .62, r * .42, r * .72], r * .3)
    elif kind == 'humerus': s.ell((0, 0, 0), (r * 1.6,) * 3, r * .5); s.cap((0, 0, 0), (0, 0, -L * .5), r * 1.15, r * .85, r); s.cap((0, 0, -L * .5), (0, 0, -L + r), r * .85, r * 1.0, r); [s.ell((x * r * 1.0, 0, -L + r * .2), (r * 1.05, r * 1.0, r * 1.05), r * .6) for x in S2]
    else: s.ell((0, 0, 0), (r * 1.9, r * 1.6, r * 1.5), r * .5); s.chain([V(-r * .9, 0, 0), V(-r * 1.15, 0, -L * .5), V(-r * .8, 0, -L)], [r * 1.15, r * .85, r * 1.05], r * .3); s.chain([V(r * .9, 0, 0), V(r * 1.25, 0, -L * .5), V(r * .85, 0, -L)], [r * 1.0, r * .8, r * 1.25], r * .3); s.ell((0, 0, -L), (r * 1.9, r * 1.3, r * 1.1), r * .5)
    s.rough((55, .0016, 5), (260, .0005, 7), band=.01); return s
def foot():
    """Bony foot, ankle at (0, 0, .07), toes towards -y."""
    s = Clay((-.07, -.20, -.01), (.07, .07, .11), .0018); s.ell((0, .030, .026), (.022, .030, .025), .008); s.ell((0, -.002, .052), (.024, .028, .022), .008); [s.ell((x, y, .040), (.014, .015, .013), .004) for x, y in ((-.016, -.032), (.006, -.034), (.022, -.026), (-.008, -.052), (.014, -.050))]
    for i in range(5):
        x = (i - 2) * .0165; l = (1.05, 1.08, 1.0, .92, .8)[i]; a = V(x * .75, -.052, .036); b = V(x * 1.22, -.052 - .052 * l, .018); c = V(x * 1.38, -.052 - .080 * l, .017); d = V(x * 1.42, -.052 - .104 * l, .009); r = (.0122, .0094, .0089, .0084, .0079)[i]; s.bone(a, b, r, bk=r * .5, knob=1.3); s.bone(b, c, r * .95, bk=r * .5, knob=1.25); s.cap(c, d, r, r * .55, r * .4)
    s.rough((200, .0008, 3), band=.006); return s
def grip(rs=.017, r=.0116, h=.0013):
    """Bony right hand closed around the z axis (radius rs); wrist at (.082, 0, 0)."""
    k = Clay((-.07, -.08, -.08), (.12, .08, .09), h); W = V(.082, 0, 0); at = lambda a, z, q: V(np.cos(a) * q, np.sin(a) * q, z); k.ell(W, (.018, .020, .017), .008); [k.ell(W + V(*o), (.0105,) * 3, .003) for o in ((-.012, -.010, .011), (-.010, -.012, -.010), (-.010, .008, .012), (-.012, .008, -.010))]
    for i in range(4):
        z = .036 - i * .0240; kn = at(-.75, z, rs + .028); k.bone(W + V(-.008, -.004, z * .5), kn, r * .9, bk=r * .5, knob=1.28); q = (.0125, .0115, .0115); curl(k, kn, [at(-.75 - s, z - .003 * n, rs + q[n]) for n, s in enumerate((1.05, 2.0, 2.9))], r * (1 if i < 3 else .88))
    t = at(.75, .026, rs + .020); k.bone(W + V(-.008, .006, .012), t, r, bk=r * .5, knob=1.28); curl(k, t, [at(1.65, .040, rs + .0125), at(2.5, .042, rs + .010)], r * 1.08); k.rough((220, .0007, 2), band=.005); return k

LIMB = dict(femur=(.385, .0315), tibia=(.375, .0262), humerus=(.265, .0256), fore=(.235, .0182))      # a little stouter than real bones, seen from above in the game (Kevin, 29.12.2026)
def bone(f, name, a, b, kind, face=(0, -1, 0), flip=1, tris=1.):
    """Places a long bone from a to b; its front looks towards face."""
    L0, r = LIMB[kind]; a, b = np.asarray(a, float), np.asarray(b, float); z = a - b; L = np.linalg.norm(z); z /= L; y = -np.asarray(face, float); x = np.cross(y, z); R = frame(z, x) @ np.diag([flip, 1, 1]).astype(np.float32); p, q, o, e = canon('bone_' + kind, lambda: long_bone(L0, r, kind)); p = p.copy(); mid = np.clip(-p[:, 2] / L0, 0, 1); p[:, 2] -= (L - L0) * smooth(.12, .88, mid); f.put(name, (p, q, o, e), 'bone', R, t=a, tris=tris)

def skeleton(f, hands, feet, chest=(0, 0, 1.235), chest_r=(0, 0, 0), hip=(0, .01, .805), hip_r=(0, 0, 0), head=(0, -.010, 1.565), head_r=(-8, 0, 0), elbows=((-.6, .5, -.4), (.6, .5, -.4)), knees=((-.25, -1, 0), (.25, -1, 0)), jaw=.35, seed=1, skull=True, legs=True, head_mat='bone', hand_mat='bone', lift=.05):
    """hands: for right (-x) and left dict(at=point, axis=direction of the thing held, back=direction from the thing to the wrist) or None (hanging)."""
    C, H = rot(*chest_r), rot(*hip_r); chest, hip = V(*chest), V(*hip); head = np.asarray(head, float) + (0, 0, lift); f.put('Rippen', canon('rippen', ribs), 'bone', C, t=chest, tris=6.8, far=ribs_far()); f.put('Becken', canon('becken', pelvis), 'bone', H, t=hip, tris=2.2)
    if skull: f.put('Kopf', canon(f'schaedel_{seed}_{int(jaw*100)}', lambda: skull_clay(.115, jaw, seed)), head_mat, rot(*head_r), .0131, head, tris=5.2, far=star(canon(f'schaedel_{seed}_{int(jaw*100)}', None)[0]))
    J = {}
    for i, x in enumerate(S2):
        a = chest + C @ V(x * .217, .008, .180); h = hands[i]; n = 'RL'[i]
        if h:
            at_, ax = np.asarray(h['at'], float), np.asarray(h['axis'], float); R = frame(ax, h['back']); w = at_ + R @ V(.082, 0, 0); mir = np.diag([1, 1 if i == 0 else -1, 1]).astype(np.float32); w0 = w.copy(); m, w = ik(a, w, .272, .240, elbows[i]); at_ = at_ + (w - w0)
            f.put('Hand' + n, canon('griff', grip), hand_mat, R @ mir, t=at_, tris=2.0); J['hand' + n] = at_
        else: w = a + V(x * .05, -.05, -.50); m, w = ik(a, w, .272, .240, elbows[i]); f.put('Hand' + n, canon('griff', grip), hand_mat, frame((0, -1, 0), (0, 0, 1)) @ np.diag([1, 1 if i == 0 else -1, 1]), t=w - V(0, 0, .082), tris=1.4); J['hand' + n] = w - V(0, 0, .082)
        bone(f, 'Oberarm' + n, a, m, 'humerus', tris=1.); bone(f, 'Unterarm' + n, m, w, 'fore', face=(x, 0, .2), tris=1.2); J['shoulder' + n], J['elbow' + n], J['wrist' + n] = a, m, w
        if legs:
            a = hip + H @ V(x * .100, -.004, 0); fx, fy, ang, fz = (*feet[i], .072)[:4]; k, b = ik(a, (fx, fy, fz), .385, .375, knees[i]); bone(f, 'Oberschenkel' + n, a, k, 'femur', face=knees[i], flip=x, tris=1.4); bone(f, 'Schienbein' + n, k, b, 'tibia', face=knees[i], flip=x, tris=1.4); f.put('Fuss' + n, canon('fuss', foot), 'bone', rot(0, 0, ang) @ np.diag([x, 1, 1]), t=(b[0], b[1], b[2] - .072), tris=1.5); J['leg' + n], J['knee' + n], J['ankle' + n] = a, k, b
    J.update(chest=chest, C=C, hip=hip, H=H, head=V(*head), HR=rot(*head_r)); f.J = J; return J
