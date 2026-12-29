"""The lich: the same sculpture as lich.py (parts.py, dress.py), split into parts with joints so that he can move. Without the plinth: he walks."""
import os, numpy as np
from kit import *
HERE = os.path.dirname(os.path.abspath(__file__))
MAT_OF = {'Krone': 'iron', 'Guertel': 'iron', 'Stab': 'wood', 'Amulett': 'gold'}
NAMES = {'Mantel': 'Umhang', 'Wams': 'Kittel', 'HandStab': 'HandR', 'HandOffen': 'HandL', 'Amulett': 'Fibel'}
TRIS = {'Kopf': 6., 'Krone': 5., 'Stabschaedel': 2.2, 'Schnallenschaedel': .6, 'Rumpf': 4., 'Guertel': 1.6, 'Stab': 3., 'HandStab': 2.4, 'HandOffen': 2.4, 'Amulett': 1.2, 'Rock': 7., 'AermelR': 2.2, 'AermelL': 2.4, 'Mantel': 6.5, 'Kragen': 2., 'KragenInnen': 1.6, 'Wams': 2.8}
def lich():
    import parts, cloth, dress
    f = Fig('lich'); f.mehr = 1.1; old = lib.Clay.mesh, cloth.add; shell = cloth.shell
    def mesh(c, name, mat=None, M=None, smooth=True): R, k, t = M or (np.eye(3), 1., (0, 0, 0)); P = cast(c); far = star(P[0]) if name in ('Kopf', 'Stabschaedel') else None; f.put(NAMES.get(name, name), P, MAT_OF.get(name, 'bone'), R, k, t, TRIS[name], far=far)
    def add(name, p, q, mat=None, M=None, uv=None, hell=None):
        a, b, c = p[q[:, 0]], p[q[:, 1]], p[q[:, 2]]      # faces look outwards, like in lib.add
        if np.einsum('ij,ij->i', a - p.mean(0), np.cross(b - a, c - a)).sum() < 0: q, uv = q[:, ::-1], uv[:, ::-1]
        f.parts.append((NAMES.get(name, name), np.asarray(p, np.float32), np.asarray(q, np.int32), paint((.33, .80, .05, (1, 1, 1)), np.clip(-hell, 0, 1) * .8, np.clip(hell, 0, 1)), uv.astype(np.float32), TRIS[name]))
    def shell_(name, F, h, mat, closed, thick=.006, cut=None, side=1): f.far[len(f.parts)] = coarse(F.astype(np.float32), closed, cut, side, thick); return shell(name, F, h, mat, closed, thick, cut, side)
    lib.Clay.mesh, cloth.add, dress.shell = mesh, add, shell_
    try:
        S = (-.42, -.26); HR = rot(-13, 0, -9); HC = V(-.004, -.050, 1.850); parts.skull_clay(.10).mesh('Kopf', 0, (HR, .0138, HC)); sk = parts.skull_clay(.13, .1, 3); sk.mesh('Stabschaedel', 0, (rot(-6, 0, -14), .0098, (S[0], S[1] - .004, 2.03))); sk.mesh('Schnallenschaedel', 0, (rot(-4), .00255, (0, -.131, 1.112)))
        parts.crown(0, HC + HR @ V(0, .011, .071), .1015, .1166, HR); parts.torso(0); parts.belt(0); parts.staff(0, *S); parts.hand_staff(0, (*S, 1.40), (-.36, -.215, 1.39)); parts.hand_open(0, (.20, -.22, 1.21), (-.55, -.45, -.45), (-.1, -.75, .6), flip=-1); parts.amulet(0)
        tmp = {'stoff2.npz': 'lich_stoff.npz'}; load = np.load
        try: np.load = lambda p, *a, **k: load(os.path.join(HERE, tmp.get(os.path.basename(str(p)), str(p))), *a, **k); dress.dress(HERE, 0)
        finally: np.load = load
    finally: lib.Clay.mesh, cloth.add = old; dress.shell = shell
    A, B = cloth.ARM_R, cloth.ARM_L; f.J = dict(hip=V(0, .01, 1.02), head=HC, shoulderR=A[0], elbowR=A[1], wristR=V(-.36, -.215, 1.39), shoulderL=B[0], elbowL=B[1], wristL=V(.20, -.22, 1.21), handR=V(*S, 1.40), handL=V(.155, -.257, 1.17), legR=V(-.08, .02, 1.0), kneeR=V(-.085, .03, .55), ankleR=V(-.085, .06, .10), legL=V(.08, .0, 1.0), kneeL=V(.10, -.085, .58), ankleL=V(.11, -.03, .10)); return f
UNITS = dict(lich=lich)
