"""Four-legged animals of flesh or bone, as one piece (companions) or in parts with joints (units, mounts). Front = -y, feet on 0."""
import numpy as np
from kit import *
from gear import S2
DOG = dict(leib=[((0, -.24, .57), (.125, .20, .165)), ((0, .06, .59), (.098, .24, .120)), ((0, .30, .59), (.100, .15, .130))], hals=[(0, -.34, .64), (0, -.50, .83)], hr=(.095, .070), kopf=(0, -.555, .885), nase=(0, -.77, .830), vorn=[(.092, -.27, .57), (.098, -.19, .37), (.098, -.24, .16), (.098, -.29, .030)], vr=(.062, .036, .026, .030), hinten=[(.088, .30, .56), (.104, .20, .36), (.100, .39, .19), (.100, .345, .030)], hr2=(.082, .042, .026, .030), schweif=[(0, .41, .64), (0, .56, .60), (0, .72, .47)], sr=(.034, .026, .010), ohr=.075)
HORSE = dict(leib=[((0, -.36, 1.14), (.235, .36, .310)), ((0, .08, 1.16), (.260, .50, .285)), ((0, .50, 1.20), (.245, .30, .270))], hals=[(0, -.56, 1.30), (0, -.98, 1.76)], hr=(.190, .105), kopf=(0, -1.02, 1.80), nase=(0, -1.36, 1.46), vorn=[(.150, -.52, 1.08), (.150, -.44, .84), (.140, -.49, .48), (.140, -.52, .055)], vr=(.120, .070, .045, .055), hinten=[(.150, .54, 1.12), (.165, .42, .80), (.150, .70, .52), (.150, .62, .055)], hr2=(.160, .085, .048, .055), schweif=[(0, .76, 1.30), (0, .92, 1.10), (0, .94, .62)], sr=(.045, .085, .030), ohr=.110)
def dims(Q, pose=None): return {**Q, **(pose or {})}
def leg_bones(s, P, r, bone, hoof, seed=1):
    P = [V(*p) for p in P]
    if bone: s.bone(P[0], P[1], r[1] * .55, knob=1.6); s.bone(P[1], P[2], r[2] * .75, knob=1.5); s.bone(P[2], P[3] + V(0, .01, .03), r[2] * .66, knob=1.45)
    else: s.chain(P[:2], [r[0], r[1]], r[0] * .4); s.chain(P[1:3], [r[1], r[2]], r[1] * .5); s.chain([P[2], P[3] + V(0, .012, .04)], [r[2] * 1.1, r[2]], r[2] * .6); s.ell(P[2], (r[2] * 1.25,) * 3, r[2] * .6)
    f = P[3]
    if hoof: s.cap(f + V(0, .02, .075), f + V(0, 0, .03), r[2] * .9, r[3] * .95, .02); s.fn(f - V(.10, .12, .06), f + V(.10, .10, .06), lambda Q: np.maximum(np.hypot(Q[..., 0] - f[0], (Q[..., 1] - f[1]) * .9) - r[3] * (1.35 - (Q[..., 2] - f[2]) * 4), np.abs(Q[..., 2] - f[2]) - .050) * .8, .004)
    else: s.ell(f + V(0, -.012, 0), (r[3] * 1.15, r[3] * 1.5, r[3] * .85), .008); [s.chain([f + V(x * r[3] * .95, -r[3] * .9, -.004), f + V(x * r[3] * 1.0, -r[3] * 1.9, -.008), f + V(x * r[3] * 1.02, -r[3] * 2.5, -.018)], [r[3] * .42, r[3] * .36, .002], .003) for x in (-1, -.34, .34, 1)]
def body_flesh(s, Q, fur=0., thin=0., seed=2):
    k = Q['leib'][0][1][2]; [s.ell(c, r, k * .45) for c, r in Q['leib']]; A = V(*Q['leib'][0][0]); B = V(*Q['leib'][2][0]); s.cap(A, B, k * .60, k * .62, k * .3); [s.ell(V(*Q[n][0]) * V(x, 1, 1) + V(x * -.015, 0, .02 * k), (k * .42, k * .72, k * .85), k * .3) for n in ('vorn', 'hinten') for x in S2]
    if thin:
        for i in range(8):
            y = A[1] + k * .1 + i * (B[1] - A[1]) * .085; [s.chain([V(x * np.sin(t) * k * .82, y + .10 * k * t, A[2] + .04 * k + np.cos(t) * k * .92) for t in np.linspace(.25, 2.5, 10)], k * .055, k * .05) for x in S2]
        s.ell((0, (A[1] + B[1]) / 2 + k * .5, A[2] - k * 1.15), (k * .8, k * 1.5, k * .55), k * .3, True); [s.ell((0, y, A[2] + k * .98 - .1 * k * np.sin((y - A[1]) * 3)), (k * .07, k * .08, k * .09), k * .05) for y in np.arange(A[1] - k * .3, B[1] + k * .5, k * .22)]
    if fur: tufts(s, Q, seed, fur)
def tufts(s, Q, seed, L, n=260):
    g = np.random.default_rng(seed); A = V(*Q['leib'][0][0]); B = V(*Q['leib'][2][0]); k = Q['leib'][0][1][2]
    for i in range(n):
        q = g.uniform(-.55, 1.2); c = A + (B - A) * q; a = g.uniform(-2.3, 2.3); r = k * np.interp(q, [-.5, 0, .5, 1, 1.2], [.55, .98, .80, .92, .6]); p = c + V(np.sin(a) * r * .80, 0, np.cos(a) * r * 1.04); d = V(np.sin(a) * .35, 1., np.cos(a) * .5 - .35); d /= np.linalg.norm(d); l = L * g.uniform(.6, 1.2) * (1.5 if abs(a) < .6 or q < .1 else 1); s.chain([p, p + d * l * .5, p + d * l + V(0, 0, -l * .3)], [k * .085, k * .065, .002], k * .05)
def neck_head(s, Q, bone=0, horse=False, jaw=.7, fur=0., ears=1., seed=3):
    a, b = (V(*p) for p in Q['hals']); K, N = V(*Q['kopf']), V(*Q['nase']); d = N - K; L = np.linalg.norm(d); d /= L; up_ = np.cross((1, 0, 0), d); up_ = up_ if up_[2] > 0 else -up_; w = Q['hr'][1]; F = np.stack([V(1, 0, 0), up_, d], 1)      # columns: side, up, forward
    P = lambda x, u, f: K + F @ V(x * w, u * w, f * L); jw = lambda x, u, f: P(x, u - jaw * f * (1.0 if not horse else .35), f)
    if bone:
        n = 7; [s.ell(a + (b - a) * t + V(0, .02 * np.sin(t * 3), 0), (w * .42, w * .40, w * .36), w * .1) for t in np.linspace(-.05, 1, n)]; [s.cap(a + (b - a) * t, a + (b - a) * t + V(0, w * .5, w * .45), w * .14, w * .05, w * .1) for t in np.linspace(0, .9, n)]
        s.ell(P(0, .10, .02), (w * .70, w * .72, w * .90), 0, False, F); s.chain([P(0, .18, .15), P(0, .10, .55), P(0, -.10, .96)], [w * .52, w * .34, w * .24], w * .25); [s.ell(P(x * .50, .28, .24), (w * .30, w * .26, w * .30), w * .06, True, F) for x in S2]; [s.chain([P(x * .62, .0, .08), P(x * .66, -.12, .28), P(x * .42, -.18, .48)], w * .13, w * .08) for x in S2]; [s.ell(P(x * .16, .22, .93), (w * .11, w * .14, w * .22), w * .03, True, F) for x in S2]; s.ell(P(0, -.35, .60), (w * .22, w * .22, L * .30), w * .1, True, F)
        [s.chain([jw(x * .55, -.10, .08), jw(x * .48, -.55, .20), jw(x * .30, -.62, .60), jw(x * .12, -.55, .92)], [w * .14, w * .19, w * .15, w * .13], w * .08) for x in S2]
    else:
        s.chain([a, (a + b) / 2 + V(0, .01, .02 * (horse + .3)), b], [Q['hr'][0], (Q['hr'][0] + w) / 2, w], Q['hr'][0] * .4); s.ell(P(0, .08, .05), (w * .92, w * .92, w * 1.15), w * .3, False, F); s.chain([P(0, .05, .25), P(0, -.06, .65), P(0, -.10, .98)], [w * (.74 if horse else .74), w * (.52 if horse else .56), w * (.52 if horse else .47)], w * .3); [s.ell(P(x * .55, -.30, .18), (w * .32, w * .50, w * .60), w * .2, False, F) for x in S2]
        if horse and jaw < .4: s.chain([P(0, -.42, .30), P(0, -.44, .90)], [w * .40, w * .34], w * .2)
        else: s.chain([jw(0, -.35, .15), jw(0, -.48, .55), jw(0, -.46, .90)], [w * .46, w * .36, w * .30], w * .12)
        [s.ell(P(x * .62, .36, .22), (w * .20, w * .17, w * .24), w * .08, True, F) for x in S2]; [s.ell(P(x * .52, .34, .22), (w * .19,) * 3, w * .02) for x in S2]; [s.chain([P(x * .40, .62, .10), P(x * .72, .50, .24), P(x * .62, .30, .36)], w * .10, w * .08) for x in S2]; [s.ell(P(x * .24, -.02, 1.02), (w * .11, w * .13, w * .12), w * .04, True, F) for x in S2]
        for x in S2: e = P(x * .50, .75, -.02); t = e + (up_ * .85 + V(x * .30, .25, .2)) * Q['ohr'] * ears; s.chain([e, (e + t) / 2 + V(x * .1 * w, 0, 0), t], [w * .26, w * .24, w * .05], w * .08); s.chain([e * .7 + t * .3 + V(0, -w * .22, 0), e * .15 + t * .85 + V(0, -w * .12, 0)], [w * .14, w * .04], w * .03, True)
        if horse: g = np.random.default_rng(seed); [s.chain([(c := a + (b - a) * t + V(0, Q['hr'][0] * (1 - .42 * t) * .9, Q['hr'][0] * (1 - .42 * t) * .55)), c + V(x * .05, .02, -.04), c + V(x * (.10 + .04 * g.random()), .01, -.14 - .12 * g.random())], [.022, .024, .004], .008) for t in np.linspace(.05, 1.12, 26) for x in (g.choice(S2),)]
    if jaw > .4 or bone: [s.cap(P(x * .24 * (1 - .2 * f), -.36 + .05 * (f > .9), f), P(x * .24 * (1 - .2 * f), -.62 - (.34 if .84 < f < .92 and not horse else 0), f), w * .075, w * .015) for x in S2 for f in np.linspace(.42, .97, 8)]; [s.cap(jw(x * .22, -.36, f), jw(x * .22, -.10 + (.28 if .84 < f < .92 and not horse else 0), f), w * .07, w * .015) for x in S2 for f in np.linspace(.42, .92, 7)]
def ribs_bone(s, Q):
    A, M, B = (V(*Q['leib'][i][0]) for i in range(3)); k = Q['leib'][0][1][2]; wz = lambda y: np.interp(y, [A[1], M[1], B[1]], [A[2], M[2], B[2]]); Y = np.linspace(A[1] - k * .75, B[1] + k * .75, 22)
    for y in Y: z = wz(y) + k * .72; s.ell((0, y, z), (k * .13, k * .13, k * .13), k * .04); s.cap((0, y, z), (0, y + k * .06, z + k * (.36 - .18 * (y > M[1]))), k * .055, k * .025, k * .05); [s.cap((0, y, z), (x * k * .26, y, z + k * .02), k * .04, k * .02, k * .04) for x in S2]
    for i in range(11):
        t = i / 10; y = A[1] - k * .45 + t * k * 2.5; w, H = k * np.interp(t, [0, .5, 1], [.52, .80, .66]), k * np.interp(t, [0, .5, 1], [1.10, 1.30, .85]); z = wz(y) + k * .72; [s.chain([V(x * np.sin(a) * w, y + k * .22 * a * .4, z - (1 - np.cos(a)) * H * .5 - .02 * k) for a in np.linspace(.1, 2.75 if t < .75 else 1.9, 13)], np.linspace(k * .068, k * .045, 13), k * .02) for x in S2]
    s.chain([V(0, A[1] - k * .5, A[2] - k * .35), V(0, A[1] + k * .5, A[2] - k * .58), V(0, A[1] + k * 1.2, A[2] - k * .50)], k * .085, k * .05)
    for x in S2: h = V(*Q['hinten'][0]) * V(x, 1, 1); s.chain([V(0, B[1] - k * .1, B[2] + k * .70), h + V(0, -k * .25, k * .45), h], [k * .14, k * .17, k * .17], k * .12); s.chain([h, h + V(-x * k * .15, k * .55, k * .15), V(0, B[1] + k * .75, B[2] + k * .45)], [k * .15, k * .09, k * .08], k * .08); v = V(*Q['vorn'][0]) * V(x, 1, 1); s.ell(v + V(0, k * .10, k * .48), (k * .06, k * .26, k * .52), k * .05, False, rot(18, x * 8, 0)); s.ell(v, (k * .15,) * 3, k * .06)
def tail(s, Q, bone=0, horse=False, seed=4):
    P = [V(*p) for p in Q['schweif']]
    if bone and not horse: t = np.linspace(0, 2, 13); [s.ell(np.array([np.interp(q, [0, 1, 2], [p[i] for p in P]) for i in range(3)]), (Q['sr'][0] * (.8 - .28 * q),) * 3, .006) for q in t]; s.chain(P, [Q['sr'][0] * .4, Q['sr'][0] * .3, .004], .006); return
    if horse: g = np.random.default_rng(seed); [s.chain([P[0], P[1] + V(g.uniform(-.05, .05), g.uniform(-.05, .05), 0), P[2] + V(g.uniform(-.09, .09), g.uniform(-.08, .08), g.uniform(-.12, .12))], [.026, .024, .004], .010) for _ in range(22 if not bone else 12)]; return
    s.chain(P, Q['sr'], .015)
FULL = lambda Q, m: (np.min([p for n in ('hals', 'vorn', 'hinten', 'schweif') for p in Q[n]] + [Q['nase']] + [np.array(c) - r for c, r in Q['leib']], 0) * V(0, 1, 1) - V(Q['leib'][0][1][0] + m, m, 0) * V(1.6, 1, 1), np.max([p for n in ('hals', 'vorn', 'hinten', 'schweif') for p in Q[n]] + [np.array(c) + r for c, r in Q['leib']], 0) * V(0, 1, 1) + V(Q['leib'][0][1][0] + m, m, m) * V(1.6, 1, 1))
def rough_(s, k, fur): s.rough((18 / k, .0045 * k, 2), (70 / k, .0018 * k * (1 + fur * 8), 3), (230 / k, .0009 * k, 4), band=.03 * k)
def hound(f, name, at, yaw, k=.8, skel=False, tris=5., mat=None, **o):
    """A hound in one piece beside a figure."""
    lo, hi = FULL(DOG, .12); s = Clay((lo[0], lo[1], -.01), hi + V(0, 0, .10), .0052); whole(s, DOG, skel, False, **o); rough_(s, .5, .5); s.far = quad_far(DOG); f.clay(name, s, mat or ('bone' if skel else 'fur'), tris, R=rot(0, 0, yaw), k=k, t=at); return f
def whole(s, Q, bone, horse, jaw=.7, fur=0., thin=0.):
    (ribs_bone(s, Q) if bone else body_flesh(s, Q, fur, thin)); neck_head(s, Q, bone, horse, jaw, fur); tail(s, Q, bone, horse); [leg_bones(s, np.array(Q[n]) * V(x, 1, 1), Q[r], bone, horse) for n, r in (('vorn', 'vr'), ('hinten', 'hr2')) for x in S2]
def quad_far(Q): return tubes([([Q['leib'][i][0] for i in range(3)], [Q['leib'][i][1][2] * .92 for i in range(3)], 6), ([Q['hals'][0], Q['hals'][1]], [Q['hr'][0], Q['hr'][1]], 4), ([Q['kopf'], Q['nase']], [Q['hr'][1], Q['hr'][1] * .45], 4), (Q['schweif'], Q['sr'], 3)] + [(np.array(Q[n]) * V(x, 1, 1), Q[r], 3) for n, r in (('vorn', 'vr'), ('hinten', 'hr2')) for x in S2])
def bone_far(Q):
    """Spine, breastbone and a few ribs for the far level."""
    A, M, B = (V(*Q['leib'][i][0]) for i in range(3)); k = Q['leib'][0][1][2]; wz = lambda y: np.interp(y, [A[1], M[1], B[1]], [A[2], M[2], B[2]]); T = [([V(0, y, wz(y) + k * .76) for y in np.linspace(A[1] - k * .75, B[1] + k * .75, 5)], k * .17, 4), ([V(0, A[1] - k * .5, A[2] - k * .35), V(0, A[1] + k * 1.2, A[2] - k * .50)], k * .10, 3)]
    for i in range(6):
        t = i / 5; y = A[1] - k * .45 + t * k * 2.5; w, H = k * np.interp(t, [0, .5, 1], [.52, .80, .66]), k * np.interp(t, [0, .5, 1], [1.10, 1.30, .85]); z = wz(y) + k * .72; T += [([V(x * np.sin(a) * w, y + k * .22 * a * .4, z - (1 - np.cos(a)) * H * .5 - .02 * k) for a in np.linspace(.1, 2.75 if t < .75 else 1.9, 5)], k * .085, 3) for x in S2]
    for x in S2: h = V(*Q['hinten'][0]) * V(x, 1, 1); v = V(*Q['vorn'][0]) * V(x, 1, 1); T += [([V(0, B[1] - k * .1, B[2] + k * .70), h], k * .20, 3), ([v + V(0, k * .16, k * .9), v], k * .17, 3)]
    return tubes(T)
def quad(f, Q, mat, k=1., bone=0, horse=False, jaw=.7, fur=0., thin=0., h=.0045, tris=(9., 5., 1.6)):
    """Animal in parts with joints for the movement: Leib, Haupt, Schweif, VBeinR1/2, HBeinR1/2."""
    A = V(*Q['leib'][0][0]); m = Q['leib'][0][1][2] * .9; pts = lambda P, r: (np.min(P, 0) - r, np.max(P, 0) + r)
    def part(n, P, r, fn, t, hh=h):
        lo, hi = pts([V(*p) for p in P], r); s = Clay(np.maximum(lo, (-9, -9, -.012)), hi, hh); fn(s); s.far = bone_far(Q) if bone and n == 'Leib' else None; rough_(s, Q['leib'][0][1][2] / .32 if horse else .5, fur); f.clay(n, s, mat, t, k=k)
    B = [np.array(c) + x * V(*r) for c, r in Q['leib'] for x in S2]; part('Leib', B, m * .45 + fur, lambda s: ribs_bone(s, Q) if bone else body_flesh(s, Q, fur, thin), tris[0]); part('Haupt', [*Q['hals'], Q['kopf'], Q['nase']], Q['hr'][0] * 1.35 + .05 + Q['ohr'], lambda s: neck_head(s, Q, bone, horse, jaw, fur), tris[1], h * .8); part('Schweif', Q['schweif'], .16, lambda s: tail(s, Q, bone, horse), tris[2])
    J = dict(leib=V(0, (Q['leib'][0][0][1] + Q['leib'][2][0][1]) / 2, A[2]), hals=V(*Q['hals'][0]), schweif=V(*Q['schweif'][0]))
    for n, r, c, j in (('vorn', 'vr', 'V', 'v'), ('hinten', 'hr2', 'H', 'h')):
        for x, sd in ((-1, 'R'), (1, 'L')):
            P = np.array(Q[n + sd] if n + sd in Q else Q[n], float) * V(x, 1, 1); i = 1 if n == 'hinten' else 2; full = lambda s, P=P, r=r: leg_bones(s, P, Q[r], bone, horse)
            cut = P[i]; dn = P[i + 1] - P[i - 1]; dn /= np.linalg.norm(dn); q = Q[r][i] * .30
            for t in (1, 2): lo_ = P[:i + 1] if t == 1 else P[i:]; part(f'{c}Bein{sd}{t}', lo_, Q[r][0 if t == 1 else i] * 1.7 + .03, lambda s, t=t, full=full, cut=cut, dn=dn, q=q: (full(s), s.fn(s.lo, s.lo + s.n * s.h, (lambda Z: q - (Z - cut) @ dn) if t == 1 else (lambda Z: q + (Z - cut) @ dn), 0, True) if False else half(s, cut, dn, q, t)), tris[2] * (1.2 if t == 1 else 1.))
            J[j + 'bein' + sd] = V(*P[0]); J[j + 'knie' + sd] = V(*P[i])
    f.J.update({a: b * k for a, b in J.items()}); return f
def half(s, c, d, q, t):
    """Keeps the upper (1) or lower (2) part of a leg, with a little overlap."""
    X = np.stack(np.meshgrid(*s.X, indexing='ij'), -1); e = (X - c) @ d; s.D[:] = np.maximum(s.D, (e - q) if t == 1 else (-e - q)).astype(np.float32)
def rat(h=.0020):
    s = Clay((-.09, -.20, -.005), (.09, .30, .16), h); s.ell((0, .02, .055), (.045, .085, .048), .01); s.ell((0, -.055, .060), (.034, .055, .036), .02); s.chain([V(0, -.10, .066), V(0, -.150, .055)], [.024, .009], .01); [s.ell((x * .024, -.085, .098), (.014, .005, .016), .003) for x in S2]; [s.ell((x * .017, -.118, .076), (.0045,) * 3, .001, True) for x in S2]; s.chain([V(0, .09, .040), V(.02, .16, .014), V(-.02, .22, .008), V(.01, .28, .010)], [.012, .008, .006, .002], .006); [s.chain([V(x * .028, y, .040), V(x * .036, y - .02, .010), V(x * .036, y - .045, .006)], [.015, .008, .005], .006) for x in S2 for y in (-.04, .06)]; s.rough((150, .0030, 3), (320, .0012, 4), band=.008); s.far = tubes([([V(0, -.15, .055), V(0, -.06, .06), V(0, .04, .055), V(0, .10, .035)], [.008, .036, .048, .012], 4), ([V(0, .09, .035), V(0, .27, .01)], [.01, .003], 3)]); return s
