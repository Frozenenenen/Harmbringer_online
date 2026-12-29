"""Fine cloth surfaces from the simulated grids."""
import numpy as np, os
from cloth import *
def dress(D, mat):
    Q = np.load(os.path.join(D, 'stoff2.npz'))
    # robe: front band with clasps, border at the hem, torn
    G = soften(Q['rock'], 1, True); F = soften(up(up(G, 6, 0, True), 6, 1), 6, True); nu, nv = F.shape[:2]; V_ = arclen(F, 1); hem = V_[:, -1:] - V_; cu = np.linalg.norm(np.roll(F, -1, 0) - F, axis=-1); S = np.cumsum(cu, 0); c0 = int(nu * .75); x = S - S[c0:c0 + 1]
    along = np.cumsum(np.full(nu, S[-1, int(nv * .9)] / nu))[:, None]; tear = torn(along[:, 0], 3, .040)[:, None]; h = weave(F) + border(hem - tear * .35, along, .040); fb = np.abs(x); h2 = border(np.abs(fb - .030), V_, .0, .0) * 0
    band = 1 - smooth(.026, .030, fb); cord = np.sqrt(np.maximum(0, 1 - ((fb - .029) / .0050) ** 2)) * .0050 * (1 + .2 * np.sin(V_ * 2 * np.pi / .009 + x * 400)); y = x / .024; t = V_ / .052; w = lambda p: np.exp(-((y - .7 * np.sin(2 * np.pi * t + p)) / .19) ** 2); stud = np.sqrt(np.maximum(0, 1 - ((((t * 2 + .5) % 1 - .5) * .026) ** 2 + x ** 2) / .0070 ** 2)) * .0062
    front = band * (.0015 + .0034 * np.minimum(w(0) + w(np.pi), 1.2)) + cord + stud; on = smooth(.05, .056, hem); h = np.where(fb < .036, weave(F) * .5 + front * on + h * (1 - on), h); shell('Rock', F, h, mat, True, .006, (hem > tear)[:, 1:], -1)
    for n, sd, G in (('AermelR', 5, sleeve_form(ARM_R, .50, -1)), ('AermelL', 6, sleeve_form(ARM_L, .52, 1))):
        F = soften(up(up(G, 5, 0, True), 5, 1), 6, True); V_ = arclen(F, 1); hem = V_[:, -1:] - V_; al = np.cumsum(np.linalg.norm(np.roll(F[:, -30], -1, 0) - F[:, -30], axis=-1))[:, None]; tear = torn(al[:, 0], sd, .016)[:, None]; shell(n, F, weave(F) + border(hem - tear * .4, al, .034), mat, True, .005, (hem > tear)[:, 1:], -1)
    # cloak: border along both front edges and the hem
    F = soften(up(up(cloak_form(), 2, 0), 2, 1), 5, False); V_ = arclen(F, 1); hem = V_[:, -1:] - V_; S = arclen(F, 0); e = np.minimum(S, S[-1:] - S); al = S[:, int(F.shape[1] * .9)][:, None]; tear = torn(al[:, 0], 9, .075)[:, None]
    h = weave(F); hb = border(e, V_, .040); hh = border(hem - tear * .5, al, .040); h = h + np.where(e < .056, hb, np.where(hem - tear * .5 < .056, hh, 0)) + sun(S - S[-1:] / 2, V_ - .62, .185); shell('Mantel', F, h, mat, False, .007, (hem > tear)[:, 1:])
    # collar: stands up behind the head, points fall onto the chest
    nu, nv = 640, 200; w = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv); U, W = np.meshgrid(w, v, indexing='ij'); ph = np.radians(163 * U); bk = np.cos(ph) * .5 + .5; H = .055 + .165 * bk ** 1.1; R = .100 + W ** 1.35 * (.085 + .075 * bk) + .006 * np.sin(U * 17) * W
    F = np.stack([np.sin(ph) * R * 1.10, .030 + np.cos(ph) * R * .95 - .03 * W * (1 - bk), 1.655 - .075 * (1 - bk) ** 1.5 + H * (W - .55 * (1 - bk) * W ** 2 * 1.9)], -1); V_ = arclen(F, 1); S = arclen(F, 0); top = V_[:, -1:] - V_; e = np.minimum(S, S[-1:] - S); al = S[:, -1:]; d = np.minimum(top, e); s = np.where(top < e, al, V_)
    F = F[:, ::-1]; h = (weave(F) + border(d, s, .026, .006)[:, ::-1]); shell('Kragen', F, h, mat, False, .007); G = F[:, ::-1]; n = normals(G, False); shell('KragenInnen', G - 0 * n + normals(F, False)[:, ::-1] * -.0075, (weave(G) + border(d, s, .026, .006)), mat, False, .001)
    # upper garment: from the belt to the shoulders, open over the ribs
    nu, nv = 760, 420; w = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv); U, W = np.meshgrid(w, v, indexing='ij'); op = np.interp(W, [0, .12, .45, .8, 1], [7, 13, 30, 36, 34]); a = np.radians((180 - op) * U); fr = .5 - .5 * np.cos(a)
    rx = np.interp(W, [0, .1, .5, .82, 1], [.139, .158, .198, .205, .165]); ry = np.interp(W, [0, .1, .5, .82, 1], [.109, .128, .152, .142, .095]); fold = (.0055 * np.sin(U * 40 + 5 * W + 2.2 * np.sin(W * 5)) + .004 * np.sin(U * 71 - 9 * W + 1.3 * np.sin(W * 9 + U * 4))) * np.interp(W, [0, .08, .4, 1], [1.5, 1.2, .7, .4]); hang = .010 * np.exp(-((W - .16) / .075) ** 2)
    k = 1 + (fold + hang) / rx; F = np.stack([np.sin(a) * rx * k, .012 + np.cos(a) * ry * k, 1.120 + .51 * W], -1); F = soften(F, 6, False)[:, ::-1]; S = arclen(F, 0); V_ = arclen(F, 1); e = np.minimum(S, S[-1:] - S); shell('Wams', F, weave(F) + border(e, V_, .026, .0055), mat, False, .006)
