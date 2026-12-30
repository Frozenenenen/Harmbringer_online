"""Colours for the figures from the kit (Kevin, 30.12.2026: "Du darfst ruhig mehr Farben benutzen. Das sind keine Zinnfiguren mehr"). The sculptures stay, grey becomes colour.
MAT: colour of every material; PART: other colours for single parts, as (tint of the plain cloth, tint of raised borders and seams, brightness)."""
import numpy as np
import kit
MAT = {'bone': (.84, .98, .20, (1, .93, .77)), 'iron': (.50, .96, .09, (.90, .95, 1)), 'dark': (.25, .80, .05, (.80, .86, 1)), 'cloth': (.34, .68, .07, (.80, .62, 1)), 'light': (.66, .92, .18, (1, .92, .75)), 'leather': (.42, .70, .09, (1, .62, .38)), 'wood': (.48, .76, .13, (1, .68, .41)),
       'skin': (.70, .82, .15, (1, .80, .66)), 'gold': (.74, 1., .16, (1, .75, .28)), 'rope': (.58, .84, .14, (1, .82, .54)), 'fur': (.36, .66, .08, (1, .74, .52)), 'hair': (.42, .74, .10, (1, .80, .60))}
GOLD, SILBER = (1.05, .76, .28), (.95, .98, 1.05)
PART = {
 'lich': {'Umhang': ((.62, .30, 1.05), GOLD, 1.), 'Kittel': ((.50, .30, .85), GOLD, 1.), 'Rock': ((.58, .30, 1.), GOLD, 1.), 'AermelR': ((.62, .30, 1.05), GOLD, 1.), 'AermelL': ((.62, .30, 1.05), GOLD, 1.), 'Kragen': ((.95, .25, .30), GOLD, 1.), 'KragenInnen': ((.95, .25, .30), GOLD, 1.), 'Krone': ((1.05, .76, .28), None, 1.25), 'Guertel': ((1.05, .76, .28), None, 1.1), 'Fibel': ((.45, 1.1, .60), GOLD, 1.2)},
 'nekromant': {'Robe': ((.36, .62, .50), (.75, 1., .72), .95), 'Gugel': ((.36, .62, .50), (.75, 1., .72), .95), 'Aermel': ((.36, .62, .50), (.75, 1., .72), .95), 'Laterne': ((.80, 1.1, .75), None, 1.)},
 'knochenhexer': {'Robe': ((.95, .28, .55), (1.05, .80, .45), 1.05), 'Gugel': ((.95, .28, .55), (1.05, .80, .45), 1.05), 'Aermel': ((.95, .28, .55), (1.05, .80, .45), 1.05), 'Nebel': ((.45, 1.1, .65), None, 1.2)},
 'bogner': {'Gugel': ((.48, .85, .42), (.85, 1., .55), 1.05)}, 'knochentrommler': {'Kappe': ((1.1, .26, .22), (1.1, .80, .35), 1.1), 'Trommel': ((1., .72, .48), None, 1.)},
 'todesritter': {'Umhang': ((1.05, .16, .18), None, 1.05), 'Schurz': ((1.05, .16, .18), GOLD, 1.05)}, 'gruftfuerst': {'Schurz': ((.72, .26, 1.), GOLD, 1.05), 'Umhang': ((.72, .26, 1.), GOLD, 1.05), 'Kragen': ((1., .88, .72), None, 1.25), 'Schild': ((.90, .90, 1.05), GOLD, 1.)},
 'totenpikenier': {'Aermel': ((1.1, .28, .20), (1.1, .92, .45), 1.05), 'Hose': ((1.1, .28, .20), (1.1, .92, .45), 1.05)}, 'knochenbuechser': {'Kittel': ((.42, .62, .95), (.9, .9, .85), .95), 'Aermel': ((.42, .62, .95), (.9, .9, .85), .95)},
 'gruftwaechter': {'Sargdeckel': ((.85, .62, .48), (.95, .92, .80), 1.)}, 'skelett': {'Schild': ((1.05, .34, .26), (1., .9, .7), 1.)}, 'knochenreiter': {'Schild': ((.62, .34, 1.), (1., .9, .7), 1.05)},
 'totenjaeger': {'Robe': ((.46, .78, .42), (.9, .85, .55), 1.1), 'Kragen': ((.75, .50, .32), None, 1.), 'Hut': ((.55, .78, .45), None, 1.2)}, 'reiterfuerst': {'Umhang': ((1.05, .42, .24), GOLD, 1.1), 'Kragen': ((1., .72, .48), None, 1.)},
 'huenenkoenig': {'Kragen': ((.85, .60, .42), None, 1.), 'Krone': ((.78, .84, .80), (.7, .95, .55), .85), 'Keule': ((.80, .85, .80), (.7, .95, .55), .80), 'Umhang': ((.85, .58, .40), None, 1.)}, 'knochendrache': {'FluegelR': ((.95, .30, .30), (1., .90, .72), 1.), 'FluegelL': ((.95, .30, .30), (1., .90, .72), 1.)},
 'totenlicht': {'Flammen': ((.40, 1.15, .50), None, 1.2), 'Docht': ((.40, 1.15, .50), None, 1.2), 'Kerze': ((1.05, 1., .82), None, 1.05), 'Augen': ((.45, 1.15, .55), None, 1.35), 'Flamme': ((.45, 1.15, .55), None, 1.35), 'Schweif': ((.45, 1.1, .60), None, 1.1)}, 'ophan': {'Leib': ((1.1, .62, .22), (1.1, .95, .45), 1.1), 'Augen': ((.45, .75, 1.1), None, 1.2)},
 'leichenmoerser': {'Fuellung': ((.85, .35, .32), None, 1.1), 'Totenarm': ((.72, .90, .62), None, 1.), 'Totenhand': ((.72, .90, .62), None, 1.)}}
def before():
    kit.MAT.update(MAT); import units_spirits as s, units_engines as e; s.FIRE = (.95, 1., .45, (1.05, .66, .20)); e.BRONZE = (.62, 1., .12, (1.02, .72, .36))
# Kevin, 30.12.2026: "Mehr Asymmetrie bei den Untoten": broken ribs on one side (side, first rib, last rib, how short 0..1)
BRUCH = {'skelett': (1, 4, 8, .55), 'bogner': (-1, 5, 8, .5), 'schleuderer': (-1, 2, 6, .6), 'knochenschuetze': (1, 5, 9, .6), 'knochenhexer': (1, 1, 5, .75), 'knochentrommler': (-1, 3, 5, .5), 'knochenreiter': (1, 2, 7, .7), 'reiterfuerst': (-1, 4, 9, .5), 'huenenkoenig': (1, 1, 6, .65), 'totenpikenier': (1, 6, 9, .5)}
def broken(f):
    side, a, b, short = BRUCH[f.name]; J = f.J; k = np.linalg.norm(J['shoulderL'] - J['shoulderR']) / .43; C = J['C']; out = []
    for i, P in enumerate(f.parts):
        if P[0] == 'Rippen':
            q = ((P[1] - J['chest']) @ C) / k; n = np.round((.160 - q[:, 2] - .018) / .0375).astype(int); cut = .150 - short * (.09 + .05 * np.sin(np.arange(40) * 7.3 + side)); gone = (q[:, 0] * side > cut[np.clip(n, 0, 39)]) & (n >= a) & (n <= b); gone |= (n >= a) & (n <= b) & (q[:, 1] < .02) & (q[:, 0] * side > .030) & (((n * 5) % 3) == 0); keep = ~gone[P[2]].any(1); P = (*P[:2], P[2][keep], *P[3:])
        out.append(P)
    f.parts = out; return f
def after(f):
    if f.name in BRUCH and 'C' in f.J: broken(f)
    T = PART.get(f.name, {}); keep = []
    for P in f.parts:
        t = T.get(P[0]) or T.get(P[0][:-1] if P[0][-1:] in 'RL' else P[0])
        if t: lo, hi, k = t; c = np.asarray(P[3], np.float32); g = c.max(1, keepdims=True); mid_ = float(np.median(g)); m = np.clip((g - mid_ * 1.42) / (mid_ * .42), 0, 1); m = m * m * (3 - 2 * m); col = np.asarray(lo, np.float32) * (1 - m) + np.asarray(hi or lo, np.float32) * m; P = (*P[:3], np.clip(g * k * col, 0, 1).astype(np.float32), *P[4:])
        keep.append(P)
    f.parts = keep; return f
