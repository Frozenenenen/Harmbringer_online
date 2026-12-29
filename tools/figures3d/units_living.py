"""People of the towns, villages and cloisters."""
import numpy as np
from kit import *
from gear import *
from wear import *
from arms import *
from things import *
from flesh import *
D = lambda *a: np.array(a, float) / np.linalg.norm(a)
UP = D(-.03, -.05, 1)
def belt(f, J, mat='leather', w=.034, z=.160, r=(.186, .142), studs=1, name='Gurt', tilt=.012): a = np.linspace(0, 2 * np.pi, 21); f.sheet(name, **strap([J['hip'] + V(np.cos(t) * r[0], .002 + np.sin(t) * r[1], z - tilt * np.sin(t)) for t in a], [(0, 0, 1)] * 21, w, mat, studs=studs), tris=1.1)
def sleeves(f, J, mat='cloth', to=1.93, r=(.084, .080, .072, .060, .054, .048), seed=4, tris=2.4, **k): [f.sheet('Aermel' + s, **sleeve(J, s, mat, to, r, seed=seed + i, **k), tris=tris) for i, s in enumerate('RL')]
def trousers(f, J, mat='cloth', seed=3, tris=2.2, **k): [f.sheet('Beinling' + s, **legging(J, s, mat, seed=seed + i, **k), tris=tris) for i, s in enumerate('RL')]
def held(q, axis=UP, back=(.15, 1, .1)): return dict(at=q, axis=axis, back=back)
STAND = ((-.15, .05, -22), (.14, -.10, 12))

def bauer():
    f = Fig('bauer'); J = person(f, (held((-.33, -.27, 1.14)), None), STAND, chest_r=(3, 0, -6), head_at=(0, -.025, 1.565), head_r=(-4, 0, 6), face=dict(age=.6, nose=1.3, seed=4))
    f.clay('Gabel', pitchfork(), 'wood', 1.8, R=frame(UP, (1, .35, 0)), t=J['handR']); on_head(f, J, 'Kappe', cap_felt(), 'cloth', 2.6); on_head(f, J, 'Haar', scalp('kurz', seed=3), 'hair', 1.6); on_head(f, J, 'Bart', beard(.015, .8, True, seed=4), 'hair', 1.6)
    f.sheet('Kittel', **garment(J, 'light', .30, None, .98, .9, seed=3, belt=False, tear=.02), tris=5.); sleeves(f, J, 'light', tear=.02); belt(f, J, 'rope', .022, studs=0); f.clay('Tasche', pouch(), 'leather', 1.6, R=rot(0, 0, 58), t=J['hip'] + V(.205, -.05, .10)); trousers(f, J, 'cloth'); boots(f, J, 'leather', (-22, 12)); return f

def stadtwache():
    f = Fig('stadtwache'); J = person(f, (held((-.33, -.26, 1.16)), dict(at=(.24, -.20, 1.02), axis=D(.5, 0, 1), back=(.7, .6, .3))), STAND, chest_r=(1, 0, -5), head_at=(0, -.015, 1.57), elbows=((-1, .6, -.5), (1, .5, -.2)), face=dict(age=.45, jaw=1.15, seed=5))
    f.clay('Hellebarde', halberd(), 'iron', 2.4, R=frame(UP, (-.25, 1, 0)), t=J['handR']); on_head(f, J, 'Helm', helm('hut'), 'iron', 3., 1.14); on_head(f, J, 'Bart', beard(.02, .7, True, seed=6), 'hair', 1.5); quilt = lambda S, W: .0062 * (np.abs(np.sin(S * 74)) ** .5) - .002; quilt.angle = True
    f.sheet('Kittel', **garment(J, 'cloth', .24, quilt, 1.03, .7, seed=5, tear=.004), tris=5.); sleeves(f, J, 'cloth', relief=quilt, r=(.092, .088, .080, .068, .060, .052), tear=.004); belt(f, J); f.sheet('Haube', **hood(J, 'iron', relief=mail, mantle=.5, wide=1.03, opening=.98, n=(760, 560), seed=7), tris=4.)
    trousers(f, J, 'leather'); [f.clay('Kniekappe' + s, cop(.054), 'iron', 1., R=frame(J['leg' + s] - J['ankle' + s], (1, 0, 0)), t=J['knee' + s] + V(0, -.020, 0)) for s in 'RL']; boots(f, J, 'leather', (-22, 12)); f.clay('Schwert', sword(.52, .022, fuller=False), 'iron', 1.4, R=frame((.10, .55, -1), (0, 1, .5)), t=J['hip'] + V(.195, -.05, .17)); f.parts[-1] = ('Scheide', *f.parts[-1][1:]); return f

def bow_pose(aim, o, reach): X = np.cross((0, 0, 1), aim); X /= np.linalg.norm(X); return np.stack([X, -np.cross(aim, X), aim], 1), o + aim * reach
def armbrust():
    f = Fig('armbrust'); aim = D(.03, -1, -.06); o = V(-.045, -.24, 1.24); R, l = bow_pose(aim, o, .23)
    J = person(f, (dict(at=o + V(0, .04, -.02), axis=D(0, .55, -.85) * -1, back=(-.35, 1, -.15)), dict(at=l, axis=aim, back=(.65, .15, -.75))), ((-.17, .10, -28), (.14, -.14, 8)), chest=(-.01, 0, 1.235), chest_r=(5, 0, -20), hip_r=(0, 0, -10), head_at=(-.02, -.045, 1.56), head_r=(2, 0, -2), elbows=((-1, .5, -.4), (.8, .2, -.7)), face=dict(age=.3, seed=7))
    f.clay('Armbrust', crossbow(), 'wood', 5., R=R, t=o); on_head(f, J, 'Helm', helm('hut'), 'iron', 3.); on_head(f, J, 'Haar', scalp('kurz', seed=5), 'hair', 1.4); f.sheet('Kittel', **garment(J, 'cloth', .26, None, 1., .8, seed=7, tear=.006), tris=4.6); sleeves(f, J, 'light', seed=6, tear=.004); belt(f, J); trousers(f, J, 'cloth', seed=5); boots(f, J, 'leather', (-28, 8)); f.clay('Koecher', quiver(6), 'leather', 1.8, R=rot(10, -14, 0), k=.8, t=J['hip'] + V(.225, .02, .02))
    C = J['C']; f.clay('Pavese', pavise(), 'wood', 4., R=C @ rot(-6, 0, 180), t=J['chest'] + C @ V(0, .235, -.17)); return f

def spiessknecht():
    f = Fig('spiessknecht'); J = person(f, (held((-.33, -.25, 1.16), D(-.03, -.05, 1)), dict(at=(.25, -.16, 1.02), axis=D(.5, 0, 1), back=(.7, .6, .3))), ((-.17, .03, -26), (.16, -.12, 14)), chest_r=(-2, 0, -6), head_at=(0, -.015, 1.575), head_r=(-6, 0, 8), elbows=((-1, .5, -.6), (1, .5, -.2)), face=dict(age=.35, seed=8))
    f.clay('Pike', pike(), 'wood', 1.8, R=frame(D(-.03, -.05, 1)), t=J['handR']); f.clay('Brustpanzer', cuirass(fauld=2), 'iron', 5., R=J['C'], t=J['chest']); on_head(f, J, 'Barett', beret(), 'cloth', 3.); on_head(f, J, 'Haar', scalp('kurz', seed=8), 'hair', 1.4); on_head(f, J, 'Bart', beard(.03, .8, True, seed=8), 'hair', 1.7)
    for i, s in enumerate('RL'): f.sheet('Aermel' + s, **sleeve(J, s, 'cloth', 1.02, (.078, .102, .104, .096, .062), puff=2, seed=3 + i, tear=.004), tris=2.2); f.sheet('Unteraermel' + s, **forearm(J, s, 'light', (.058, .056, .050, .044)), tris=1.1); f.sheet('Hose' + s, **hose(J, s, 'cloth', 'light', seed=5 + i), tris=2.4)
    [f.sheet('Beinling' + s, **legging(J, s, 'light', (.060, .062, .062, .060, .056, .058, .046, .042), seed=5), tris=1.6) for s in 'RL']; boots(f, J, 'leather', (-26, 14)); f.clay('Schwert', sword(.40, .024, guard=.06, fuller=False), 'iron', 1.2, R=frame((.75, .35, -.5), (0, 1, .5)), t=J['hip'] + V(.12, -.17, .13)); f.parts[-1] = ('Scheide', *f.parts[-1][1:]); return f

quilted = lambda S, W: .0055 * (np.abs(np.sin(S * 52)) ** .5) - .002
quilted.angle = True
def buechsenschuetze():
    f = Fig('buechsenschuetze'); aim = D(.04, -1, -.03); o = V(-.075, -.21, 1.215); R, l = bow_pose(aim, o, .25)
    J = person(f, (dict(at=o + V(0, 0, -.005), axis=aim, back=(-.35, .6, -.5)), dict(at=l, axis=aim, back=(.65, .15, -.75))), ((-.18, .12, -30), (.13, -.15, 8)), chest=(-.01, .01, 1.235), chest_r=(4, 0, -24), hip_r=(0, 0, -12), head_at=(-.02, -.035, 1.565), head_r=(0, 0, 0), elbows=((-1, .5, -.3), (.8, .2, -.7)), face=dict(age=.3, seed=9))
    f.clay('Buechse', gonne(), 'iron', 4., R=R, t=o); on_head(f, J, 'Barett', beret(False), 'cloth', 3.); on_head(f, J, 'Haar', scalp('kurz', seed=9), 'hair', 1.5); on_head(f, J, 'Bart', beard(.0, .5, True, seed=9), 'hair', 1.3); f.sheet('Kittel', **garment(J, 'cloth', .13, quilted, 1., .9, seed=9, tear=.004), tris=4.6); sleeves(f, J, 'light', r=(.094, .092, .080, .064, .056, .048), seed=8, tear=.004); belt(f, J); trousers(f, J, 'dark', r=(.090, .088, .074, .058, .054, .054, .043, .040), fold=.5); boots(f, J, 'leather', (-30, 8)); f.clay('Tasche', pouch(), 'leather', 1.6, R=rot(0, 0, 60), t=J['hip'] + V(.205, -.05, .11))
    from units_crypt import flask
    C, c = J['C'], J['chest']; P = [(-.12, -.02, .235), (-.10, -.135, .14), (.02, -.170, .02), (.15, -.12, -.12), (.18, .06, -.16), (.05, .160, -.02), (-.08, .14, .16)]; U = [(1, .2, .2), (.9, 0, .5), (.8, 0, .7), (.6, .2, .8), (-.3, 0, 1), (-.6, 0, .8), (-.9, 0, .4)]; f.sheet('Riemen', **strap([c + C @ V(*p) for p in P], [C @ V(*u) for u in U], .026, studs=1), tris=1.1); [f.clay('Pulver' + str(i), flask(), 'wood', .5, R=C, t=c + C @ V(x, y - .012, z - .035)) for i, (x, y, z) in enumerate(((-.05, -.172, .085), (.0, -.184, .035), (.055, -.176, -.015), (.105, -.156, -.065)))]; return f

def robed(f, J, mat='cloth', seed=4, wide=1.05, flare=1.25, L=.785, tear=.012, drop=.14, hooded=None, **k):
    f.sheet('Robe', **garment(J, mat, L, None, wide, flare, seed=seed, tear=tear, n=(760, 700), **k), tris=6.5); sleeves(f, J, mat, 1.93, (.084, .080, .076, .076, .084, .096), seed=seed + 2, drop=drop, tear=tear)
    if hooded: f.sheet('Gugel', **hood(J, hooded, seed=seed + 5, mantle=.6, wide=1.08, opening=1.08, tip=.06), tris=4.)
def moench():
    f = Fig('moench'); J = person(f, (dict(at=(.10, -.30, 1.13), axis=D(-.4, -.1, 1), back=(-1, .5, 0)), dict(at=(.30, -.40, 1.27), axis=D(.1, 1, .05), back=(.2, .3, -1))), ((-.11, .03, -14), (.12, -.09, 12)), head_at=(0, -.03, 1.555), head_r=(4, 0, 6), elbows=((-1, .4, -.4), (.8, .5, -.6)), face=dict(age=.6, fat=.8, nose=1.2, seed=10), lift=.045)
    on_head(f, J, 'Haar', scalp('tonsur', seed=10), 'hair', 2.); robed(f, J, seed=10, belly=.7); f.J['laterne'] = J['handL'] + V(0, 0, -.015); f.clay('Laterne', lantern(), 'iron', 2.6, t=J['handL'] + V(0, 0, -.020)); f.sheet('Kragen', **cowl(J, 'cloth', seed=11), tris=2.4); belt(f, J, 'rope', .024, .185, (.196, .168), 0); f.clay('Strick', cordend(J, .06, -.185), 'rope', .7); f.clay('Anhaenger', cross(.10, .065, .006, .0014, False), 'gold', .7, R=rot(180), t=J['chest'] + V(0, -.196, .03)); sandals(f, J); return f
def cowl(J, mat, seed=3, n=(420, 220)):
    """Hood lying on the shoulders: thick rolls of cloth around the neck."""
    C, cc = J['C'], J['chest']
    def fn(U, W): a = U * 2 * np.pi; r = ip(W, 0, .088, .25, .104, .5, .165, .8, .250, 1, .272); z = ip(W, 0, .262, .12, .292, .3, .284, .5, .262, .8, .192, 1, .130); b = np.clip(np.sin(a), 0, 1); f = .012 * np.sin(a * 5 + seed) * smooth(.3, .8, W) + .010 * np.sin(W * 16 + np.sin(a * 2)) * (1 - smooth(.6, 1, W)); Q = np.stack([np.cos(a) * (r + f), .012 + np.sin(a) * (r * .80 + f) + .055 * b * np.sin(np.clip(W * 1.6, 0, 1) * np.pi), z - .05 * b * smooth(.1, .5, W) * (1 - smooth(.6, 1, W))], -1) @ np.asarray(C).T + cc; return Q[..., 0], Q[..., 1], Q[..., 2]
    F = soften(grid(fn, *n, closed=True), 5, True); D_ = arclen(F, 1); hem = D_[:, -1:] - D_; return dict(F=F, h=weave(F) + cord(hem - .008, .0055), mat=mat, closed=True, thick=.005, side=-1)
def cordend(J, x, y, L=.38, r=.0085): o = J['hip'] + V(x, y, .18); return wire([o + V(.012 * np.sin(t * 5), -.030 * t, -L * t) for t in np.linspace(0, 1, 16)] + [o + V(.012 * np.sin(5), -.030, -L - .02)], r)
def sandals(f, J, ang=(-14, 12), mat='skin'):
    for s, a in zip('RL', ang): x = -1 if s == 'R' else 1; c = J['ankle' + s]; P = canon('fussnackt_100_0', lambda: foot_bare(1.)); f.put('Fuss' + s, P, mat, rot(0, 0, a) @ np.diag([-x, 1, 1]), t=(c[0], c[1], c[2] - .072), tris=1.3)

def priester():
    f = Fig('priester'); J = person(f, (dict(at=(-.30, -.36, 1.52), axis=D(-.05, -.08, 1), back=(-.15, .5, -1)), dict(at=(.17, -.30, 1.14), axis=D(1, 0, .25), back=(.3, .4, -1))), ((-.11, .03, -14), (.12, -.09, 12)), head_at=(0, -.015, 1.57), head_r=(-8, 0, -6), elbows=((-1, .5, -.5), (1, .4, -.5)), face=dict(age=.75, nose=1.2, mouth=.35, seed=12))
    f.clay('Kreuz', cross(), 'gold', 2.2, R=frame(D(-.05, -.08, 1), (1, .1, 0)), t=J['handR']); f.clay('Buch', book(), 'leather', 2., R=rot(-20, 0, 14), t=J['handL'] + V(-.03, -.055, .07)); on_head(f, J, 'Haar', scalp('kranz', seed=12), 'light', 1.8); robed(f, J, 'light', seed=12, flare=1.1, wide=.98, neck=.85); f.sheet('Kasel', **chasuble(J, 'cloth', seed=13), tris=5.); sandals(f, J, mat='leather'); return f
def chasuble(J, mat, seed=3, n=(620, 420)):
    """Bell-shaped mass vestment with a cross-shaped band; arms come out below its edge."""
    C, cc = J['C'], J['chest']
    def fn(U, W): a = U * 2 * np.pi; cs, sn = np.cos(a), np.sin(a); rx = ip(W, 0, .100, .12, .165, .28, .252, .5, .275, 1, .215); ry = ip(W, 0, .100, .12, .152, .28, .186, .5, .200, 1, .215); side = np.abs(cs) ** 3; L = .92 - .54 * side; z = ip(W, 0, .272, .12, .246, .28, .176, .5, -.03, 1, -.03) - np.clip((W - .5) / .5, 0, 1) * (L - .26); fo = smooth(.35, 1, W) * (.012 * np.sin(a * 8 + seed) + .006 * np.sin(a * 15)); Q = np.stack([cs * (rx + fo), .004 + sn * (ry + fo), z], -1) @ np.asarray(C).T + cc; return Q[..., 0], Q[..., 1], Q[..., 2]
    F = soften(grid(fn, *n, closed=True), 5, True); U, W = UV(n); S, D_ = arclen(F, 0), arclen(F, 1); hem = D_[:, -1:] - D_; P = (F - cc) @ np.asarray(C); x, z = P[..., 0], P[..., 2]; band = np.where((np.abs(x) < .030) | ((np.abs(z - .04 - np.abs(x) * .55) < .028)), .0042, 0) * (np.abs(P[..., 1]) > .08); return dict(F=F, h=weave(F) + band + border(hem, S, .030), mat=mat, closed=True, thick=.005, side=-1)

def hexe():
    f = Fig('hexe'); J = person(f, (held((-.34, -.27, 1.13)), dict(at=(.29, -.33, 1.12), axis=D(.25, -.35, 1), back=(-.3, .8, -.5))), ((-.10, .03, -14), (.11, -.09, 12)), chest=(0, .0, 1.215), chest_r=(6, 0, -5), head_at=(0, -.05, 1.545), head_r=(-2, 0, -5), elbows=((-1, .6, -.5), (.9, .6, -.5)), face=dict(age=.8, fem=.7, nose=1.9, mouth=.3, gaunt=.4, seed=14))
    f.clay('Stab', staff(), 'wood', 2.6, R=frame(UP), t=J['handR']); f.clay('Kraeuter', herbs(), 'cloth', 2.4, R=frame(D(.25, -.35, 1)), t=J['handL']); on_head(f, J, 'Haar', scalp('wild', .20, seed=14), 'hair', 4.4); robed(f, J, 'cloth', seed=14, tear=.09, drop=.10, fem=.9, belt=False); belt(f, J, 'leather', .040, .190, (.176, .142)); f.sheet('Tuch', **cowl(J, 'light', seed=15), tris=2.); f.clay('Tasche', pouch(), 'leather', 1.5, R=rot(0, 0, 50), t=J['hip'] + V(.195, -.09, .12)); sandals(f, J); return f

def kleriker():
    f = Fig('kleriker'); J = person(f, (dict(at=(-.32, -.40, 1.34), axis=D(-.1, 1, .05), back=(-.2, .3, -1)), held((.34, -.26, 1.15), D(.03, -.05, 1), (-.15, 1, .1))), ((-.11, .03, -14), (.12, -.09, 12)), head_at=(0, -.02, 1.565), head_r=(-2, 0, -4), elbows=((-1, .5, -.5), (1, .6, -.5)), face=dict(age=.4, seed=16))
    f.J['laterne'] = J['handR'] + V(0, 0, -.01); f.clay('Rauchfass', censer(), 'gold', 2.8, t=J['handR'] + V(0, 0, -.012)); f.clay('Stab', staff(kind='kreuz'), 'gold', 2.2, R=frame(D(.03, -.05, 1)), t=J['handL']); f.parts[-1] = ('StabL', *f.parts[-1][1:])
    f.sheet('Haube', **hood(J, 'iron', relief=mail, mantle=.8, wide=1.04, opening=1.0, n=(780, 620), seed=7), tris=4.6); robed(f, J, 'light', seed=17, flare=1.2); f.sheet('Schurz', **stole(J, 'cloth'), tris=1.8); belt(f, J, 'leather', .036, .185, (.186, .150)); sandals(f, J, mat='leather'); return f
def stole(J, mat, w=.105, L=.86, n=(170, 520)):
    """Long front panel with an embroidered cross, over the belt."""
    C, cc, h0 = J['C'], J['chest'], J['hip']
    def fn(U, W): u = U * 2 - 1; z = cc[2] + .10 - W * (L + .20); d = np.interp(z, [.0, .55, .82, .99, 1.10, 1.24, 1.40], [.275, .240, .196, .156, .172, .184, .160]); return h0[0] + u * w * (1 + .12 * W), h0[1] - d - .010 + .20 * (u * w) ** 2 * 4 + .008 * np.sin(u * 4 + W * 7) * W, np.maximum(z, .05)
    F = soften(grid(fn, *n), 6); S, D_ = arclen(F, 0), arclen(F, 1); e = np.minimum(np.minimum(S, S[-1:] - S), D_[:, -1:] - D_); U, W = np.meshgrid(np.linspace(-1, 1, n[0]), np.linspace(0, 1, n[1]), indexing='ij'); x, y = U * w, W * (L + .2); cr = np.where(((np.abs(x) < .013) & (np.abs(y - .86) < .10)) | ((np.abs(x) < .055) & (np.abs(y - .82) < .013)), .0045, 0); return dict(F=F, h=weave(F) + border(e, y, .022) + cr, mat=mat, thick=.004, side=-1)

def heideschwester():
    f = Fig('heideschwester'); J = person(f, (dict(at=(-.20, -.37, 1.22), axis=D(-.1, -.1, 1), back=(-.5, .8, -.4)), dict(at=(.25, -.24, 1.08), axis=D(.2, 1, .1), back=(.6, .3, -.9))), ((-.09, .03, -14), (.10, -.08, 12)), chest=(0, .0, 1.215), head_at=(0, -.03, 1.545), head_r=(4, 0, -8), elbows=((-1, .5, -.5), (1, .6, -.5)), face=dict(age=.15, fem=1., nose=.7, brow=.6, seed=18))
    f.clay('Flasche', bottle(), 'light', 1.2, R=frame(D(-.1, -.1, 1)), t=J['handR'] + V(0, 0, .055)); f.clay('Korb', basket(), 'wood', 4., R=rot(0, 0, 70), t=J['wristL'] + V(0, .02, -.005)); f.sheet('Gugel', **hood(J, 'light', seed=18, mantle=1.1, wide=1.06, opening=1.02), tris=4.2); f.sheet('Schleier', **veil(J, 'dark', seed=19), tris=3.4); robed(f, J, 'cloth', seed=18, fem=1., drop=.08); f.sheet('Schurz', **stole(J, 'light', .150, .62), tris=2.); belt(f, J, 'rope', .022, .190, (.178, .152), 0); sandals(f, J, mat='leather'); return f
def veil(J, mat, L=.52, seed=3, wide=1., n=(420, 420)):
    """Cloth over the head, open in front, falls behind the shoulders."""
    H, hr, C, cc = J['head'], np.asarray(J['HR']), np.asarray(J['C']), J['chest']
    def fn(U, W):
        u = (U * 2 - 1); a = u * (1.95 - .15 * W); th = np.clip(W / .36, 0, 1) * 1.75; r = np.sin(np.minimum(th, np.pi / 2)); z = .034 + np.cos(np.minimum(th, np.pi / 2)) * .156 - np.maximum(th - np.pi / 2, 0) * .12; P = np.stack([np.sin(a) * r * .137, .024 + np.cos(a) * r * .160, z], -1) @ hr.T + H; w2 = np.clip((W - .36) / .64, 0, 1); fo = .012 * np.sin(u * 13 + seed) * w2; rx = .135 + (.235 * wide - .135) * smooth(0, .55, w2); ry = .150 + .035 * smooth(0, .5, w2); B = np.stack([np.sin(a) * (rx + fo), .024 + np.cos(a) * (ry + fo), .30 - w2 * L], -1) @ C.T + cc; m = smooth(.30, .52, W)[..., None]; Q = P * (1 - m) + B * m; return Q[..., 0], Q[..., 1], Q[..., 2]
    F = soften(grid(fn, *n), 10); S, D_ = arclen(F, 0), arclen(F, 1); e = np.minimum(np.minimum(S, S[-1:] - S) + (D_ < .05) * 1, D_[:, -1:] - D_); return dict(F=F, h=weave(F) + cord(e - .008, .0050), mat=mat, thick=.004, side=1)

def grabbruder():
    f = Fig('grabbruder'); J = person(f, (held((-.34, -.27, 1.10)), dict(at=(.31, -.38, 1.24), axis=D(.1, 1, .05), back=(.2, .3, -1))), ((-.11, .03, -14), (.12, -.09, 12)), head_at=(0, -.045, 1.555), head_r=(3, 0, 0), elbows=((-1, .6, -.5), (.9, .5, -.6)), face=dict(age=.6, gaunt=.5, jaw=1.1, seed=20))
    f.clay('Spaten', spade(-.80, .50), 'iron', 2.4, R=frame(UP, (1, .3, 0)), t=J['handR']); f.J['laterne'] = J['handL'] + V(0, 0, -.015); f.clay('Laterne', lantern(), 'iron', 2.6, t=J['handL'] + V(0, 0, -.020)); on_head(f, J, 'Bart', beard(.03, .7, True, seed=20), 'hair', 1.6); robed(f, J, 'dark', seed=20, hooded='dark', neck=.8); f.sheet('Schurz', **crossband(J, 'light'), tris=1.2); belt(f, J, 'rope', .024, .185, (.186, .152), 0); f.clay('Strick', cordend(J, -.05, -.165), 'rope', .7); boots(f, J, 'leather', (-14, 12)); return f
def crossband(J, mat, n=(180, 200), s=.135):
    """Cross of cloth sewn on the chest."""
    C, cc = np.asarray(J['C']), J['chest']
    def fn(U, W): x = (U - .5) * s; z = .052 - W * s * 1.12; Q = np.stack([x, -.176 + 2.6 * x * x - .30 * np.clip(.06 - z, 0, .1) * 0 + .35 * np.clip(z - .05, 0, 1), z], -1) @ C.T + cc; return Q[..., 0], Q[..., 1], Q[..., 2]
    F = grid(fn, *n); U, W = np.meshgrid(np.linspace(-1, 1, n[0]), np.linspace(-1, 1, n[1]), indexing='ij'); w = .20 + .10 * np.maximum(np.abs(U), np.abs(W)) ** 3; k = (np.abs(U) < w) | (np.abs(W + .12) < w); return dict(F=F, h=weave(F) + .001, mat=mat, thick=.004, side=-1, cut=k)

def sachsenkrieger():
    f = Fig('sachsenkrieger'); ax = D(-.10, -.62, .80); r = V(-.34, -.33, 1.13); l = V(.31, -.33, 1.15); J = person(f, (dict(at=r, axis=ax, back=(.15, 1, .3)), dict(at=l, axis=(0, .15, 1), back=(-.5, 1, 0))), ((-.17, .08, -22), (.15, -.15, 12)), chest=(0, -.01, 1.235), chest_r=(5, 0, -8), head_at=(0, -.04, 1.565), head_r=(-3, 0, -2), face=dict(age=.8, jaw=1.1, nose=1.2, mouth=.25, seed=21))
    f.clay('Sax', seax(.42), 'iron', 1.8, R=frame(ax, (0, -1, 0)), t=J['handR']); f.clay('Schild', round_shield(.27, seed=6, cracks=False), 'wood', 3.2, R=rot(6, 0, 20), t=l + V(.045, -.085, 0)); on_head(f, J, 'Helm', helm('nacken'), 'iron', 2.8); on_head(f, J, 'Bart', beard(.11, 1., True, 2, seed=21), 'light', 3.); on_head(f, J, 'Haar', scalp('unterhelm', .08, seed=21), 'light', 2.4)
    f.sheet('Kittel', **garment(J, 'cloth', .30, None, 1.02, .9, seed=21, tear=.02), tris=4.6); sleeves(f, J, 'cloth', seed=21, tear=.01); belt(f, J, 'leather', .046); trousers(f, J, 'light', seed=21, r=(.092, .092, .080, .066, .060, .058, .048, .042)); [f.clay('Wickel' + s, wraps(J, s), 'rope', 1.2) for s in 'RL']; boots(f, J, 'leather', (-22, 12)); f.sheet('Umhang', **cape(J, 'fur', 1.0, .30, seed=8, tear=.05), tris=4.); f.clay('Fibel', brooch(), 'gold', .7, R=J['C'], t=J['chest'] + J['C'] @ V(-.10, -.150, .19)); return f
def brooch(h=.0014): s = Clay((-.04, -.02, -.04), (.04, .02, .04), h); s.fn((-.03, -.01, -.03), (.03, .01, .03), lambda P: np.maximum(np.abs(np.hypot(P[..., 0], P[..., 2]) - .022) - .0055, np.abs(P[..., 1]) - .005) * .9); s.cap((-.03, -.006, -.012), (.03, -.006, .012), .003); return s
def wraps(J, s):
    a, b = J['knee' + s] + V(0, 0, -.03), J['ankle' + s] + V(0, 0, .06); d = (b - a) / np.linalg.norm(b - a); X = np.cross(d, (0, 1, 0)); X /= np.linalg.norm(X); Y = np.cross(d, X); P = [a + (b - a) * t + (X * np.cos(t * 48) + Y * np.sin(t * 48)) * np.interp(t, [0, .3, 1], [.057, .060, .046]) for t in np.linspace(0, 1, 130)]; return wire(P, .0060, .0024)
UNITS = dict(bauer=bauer, stadtwache=stadtwache, armbrust=armbrust, spiessknecht=spiessknecht, buechsenschuetze=buechsenschuetze, moench=moench, priester=priester, hexe=hexe, kleriker=kleriker, heideschwester=heideschwester, grabbruder=grabbruder, sachsenkrieger=sachsenkrieger)
