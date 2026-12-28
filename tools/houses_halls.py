"""Town halls and castles of the ordinary places (kinds rathaus, burg)."""
import numpy as np
from church_parts import *

OAK = (92, 66, 46)


def arcade(p, w, n, h, st=LIGHT, z=0.):
    """Open pointed arcade on the ground floor."""
    b = w / n
    for i in range(n): p.arch(i * b + .3, z, b - .6, h + .25, st); p.arch(i * b + .55, z, b - 1.1, h, (32, 28, 26))


def rathaus_a():
    """Town hall of brick: arcade, council hall with tall windows, stepped gables."""
    m = basics(34); w, L, H, gh = 13, 15, 9.4, 8.0; roof = roof_panel(m, 15.4, 10.6, TILE); st = LIGHT; p = mass(m, w, H + gh + .4, "brick", .3, (4.8, H)); arcade(p, w, 4, 3.9, st); piers(m, "brick")
    for i in range(5): x = 1.0 + i * 2.4; p.arch(x - .15, 5.3, 1.7, 3.6, (112, 62, 48)); p.lancet(x + .15, 5.6, 1.1, 2.9, st)
    for z, n in ((H + .7, 5), (H + 3.2, 3), (H + 5.6, 1)): [p.arch(w / 2 + (i - (n - 1) / 2) * 1.8 - .6, z, 1.2, 1.9, (206, 192, 164)) for i in range(n)]; [p.window(w / 2 + (i - (n - 1) / 2) * 1.8 - .3, z + .3, .6, .9, stone=st) for i in range(n)]
    p.dirt(); s = mass(m, L, H, "brick", .3, (4.8,)); arcade(s, L, 5, 3.9, st); [s.lancet(1.0 + i * 2.7, 5.6, 1.2, 2.9, st) for i in range(5)]; frieze(s, H - 1.0, L); s.shade(H, .7, .5); s.dirt(); x0, x1, y0, y1 = -w / 2, w / 2, -L / 2, L / 2; walls(m, x0, x1, y0, y1, 0, H, p, s, p, s)
    for y, o in ((y0, -1), (y1, 1)): stepped(m, x0, x1, y, o, H, gh, 6, p, .5)
    saddle(m, x0, x1, y0 + .45, y1 - .45, H, gh - .9, roof, .35); turret(m, 0, 0, H + gh - 1.2, roof, .75, 2.0, 4.0, cr=False); chimney(m, 3.4, 3.5, H + 2, H + 6.4, .45); return m


def rathaus_c():
    """Town hall of oak and lime on an arcade, with a bell turret."""
    m = basics(40); w, L, zs, gh = 11, 14, [0, 3.6, 6.8], 7.0; roof = roof_panel(m, 15.6, 9.6, SHINGLE); g = timber_front(m, w, zs, gh, 7, "lime", [(), (0, 1, 2, 3, 4, 5, 6)], None, ((-1.6, .12), (0, .12), (1.6, .12), (0, .42)), shutters=None); arcade(g, w, 4, 3.0, WOOD_LIGHT); s = timber_front(m, L, zs, 0, 9, "lime", [(), (0, 1, 3, 4, 5, 7, 8)]); arcade(s, L, 5, 3.0, WOOD_LIGHT)
    gabled(m, -w / 2, w / 2, -L / 2, L / 2, zs, gh, g, g, s, s, roof, jet=.5, hip=1.6); W = timber_front(m, 5.6, zs, 4.4, 4, "lime", [(1, 2), (0, 1, 2, 3)], None, ((0, .2),)); m.turned(0); across(m, -w / 2 - 1.6, w / 2 + 1.6, -1.8, 3.8, zs[-1], 4.4, None, W, roof, over=.4)
    for x, o in ((-w / 2 - 1.6, -1), (w / 2 + 1.6, 1)): [m.face([(x, y, 0), (x - o * 1.7, y, 0), (x - o * 1.7, y, zs[-1]), (x, y, zs[-1])], W, [(0, 0), (1.4, 0), (1.4, zs[-1]), (0, zs[-1])], (0, t, 0)) for y, t in ((-1.8, -1), (3.8, 1))]
    m.pop(); cu = sheet(m, 3.6, 4.2); turret(m, 0, -3.0, zs[-1] + gh - .3, cu, .9, 2.4, 3.8, cr=False); chimney(m, -2.6, 5, 9.5, 14.6, .45); return m


def ground(m, r, h, color=(112, 122, 80), n=14):
    """Low castle hill with sloping sides."""
    g = new(m, 6, 6, color); g.rough(.08, .16); m.foot = g; P = [np.radians(360 * k / n) for k in range(n)]
    for i in range(n): a, b = P[i], P[(i + 1) % n]; q = lambda t, R, z: (np.cos(t) * R, np.sin(t) * R, z); m.face([q(a, r + h * 1.4, 0), q(b, r + h * 1.4, 0), q(b, r, h), q(a, r, h)], g, [(3 + 3 * np.cos(a), 3 + 3 * np.sin(a)), (3 + 3 * np.cos(b), 3 + 3 * np.sin(b)), (3 + 2.6 * np.cos(b), 3 + 2.6 * np.sin(b)), (3 + 2.6 * np.cos(a), 3 + 2.6 * np.sin(a))], (np.cos((a + b) / 2), np.sin((a + b) / 2), .8)); m.face([q(a, r, h), q(b, r, h), (0, 0, h)], g, [(3 + 3 * np.cos(a), 3 + 3 * np.sin(a)), (3 + 3 * np.cos(b), 3 + 3 * np.sin(b)), (3, 3)], (0, 0, 1))


def burg_b():
    """Round castle on a hill: curtain wall, towers with red caps, hall and keep."""
    m = basics(26); red = [(168, 92, 74), (158, 84, 68), (178, 102, 82)]; roof = roof_panel(m, 16, 7, red); piers(m, "grey"); hill = 1.6; ground(m, 14.5, hill); p = mass(m, 14, 6.6, "grey", .8); [p.rect(1.2 + i * 2.6, 3.0, .25, 1.4, (32, 30, 30)) for i in range(5)]; p.dirt(); A = np.radians([-112, -68, -8, 48, 100, 150, 205]); C = [(np.cos(a) * 12.6, np.sin(a) * 12.6) for a in A]
    def inner():
        for i in range(1, 7): curtain(m, C[i], C[(i + 1) % 7], 5.6, p, 1.5)
        big = mass(m, 18, 13, "grey", .8, (6.0,)); [big.rect(1.5 + i * 3.2, z, .3, 1.3, (30, 28, 28)) for i in range(5) for z in (4, 8.4, 11)]; big.dirt(); sm = mass(m, 13, 8, "grey", .8); [sm.rect(1.5 + i * 2.8, z, .25, 1.2, (30, 28, 28)) for i in range(4) for z in (3, 5.6)]; sm.dirt()
        round_tower(m, *C[5], 3.3, 13, big, roof, 6.4)
        for i in (2, 3, 4, 6): round_tower(m, *C[i], 2.1, 8, sm, roof, 4.4, 10)
        g = mass(m, 6, 11, "grey", .8); portal(g, 3, 2.6, 4.2, LIGHT); g.window(1.2, 7, .7, 1, stone=LIGHT); g.window(4.1, 7, .7, 1, stone=LIGHT); g.dirt(); cy = (C[0][1] + C[1][1]) / 2; tower(m, 0, cy, 3, 9, g, "tent", 4.6, roof, b=2.4, side=p, cr=False); m.box((-4.9, cy - .8, 0), (-2.9, cy + .8, 6), p, "u"); m.box((2.9, cy - .8, 0), (4.9, cy + .8, 6), p, "u")
        h = mass(m, 6.2, 11, "grey", .5); [h.window(x, 5.2, .8, 1.3, stone=LIGHT) for x in (1.2, 4.0)]; h.window(2.6, 8, .8, 1, stone=LIGHT); s = mass(m, 12, 6.8, "grey", .5); s.door(5, 1.4, 2.4, OAK); [s.window(1.2 + i * 2.5, 4.4, .8, 1.3, stone=LIGHT) for i in range(4)]; s.shade(6.8, .7, .5); across(m, -4, 8, 2.8, 9, 6.8, 4.2, s, h, roof)
        f = timber_front(m, 7, [0, 3.0], 0, 5, "lime", [(0, 3)], (1.5, 1.4, 2.1, OAK)); e = timber_front(m, 4.4, [0, 3.0], 2.8, 3, "lime", [()], None, ()); m.turned(-60, -6.2, -1.5); long_house(m, 7, 4.4, 3.0, 2.8, f, e, roof, over=.3, ov=.4); m.pop()
    lift(m, inner, hill); return m


def burg_c():
    """Square castle: strong keep, ring wall with corner turrets, timbered houses in the bailey."""
    m = basics(26); roof = roof_panel(m, 11, 6, SLATE); piers(m, "grey"); p = mass(m, 14, 6.4, "grey", .9); [p.rect(1.2 + i * 2.6, 3.0, .25, 1.3, (32, 30, 30)) for i in range(5)]; p.dirt(); a, b = 14, 11; Q = [(-a, -b), (a, -b), (a, b), (-a, b)]; lawn(m, Q, .06, (128, 116, 88))
    curtain(m, Q[0], (-3, -b), 5.4, p); curtain(m, (3, -b), Q[1], 5.4, p); [curtain(m, Q[i], Q[(i + 1) % 4], 5.4, p) for i in (1, 2, 3)]; s = mass(m, 11, 8, "grey", .8); [s.rect(1.4 + i * 2.6, z, .25, 1.2, (30, 28, 28)) for i in range(4) for z in (3, 5.7)]; s.dirt(); [round_tower(m, x, y, 1.8, 7.6, s, roof, 4.0, 10) for x, y in Q]
    g = mass(m, 6.4, 8.4, "grey", .8); portal(g, 3.2, 2.7, 4.0, LIGHT); g.rect(1.0, 5.6, .3, 1.2, (30, 28, 28)); g.rect(5.1, 5.6, .3, 1.2, (30, 28, 28)); g.dirt(); walls(m, -3.2, 3.2, -b - 2, -b + 2, 0, 8.4, g, s); pyramid(m, -3.2, 3.2, -b - 2, -b + 2, 8.4, 3.8, roof, .4)
    k = mass(m, 8.4, 19, "grey", 1.4, (6.4, 12.4)); [k.lancet(x, z, .8, 1.9, LIGHT) for x in (1.8, 5.8) for z in (8, 14.2)]; k.rect(4.05, 3.4, .3, 1.4, (30, 28, 28)); k.dirt(2.4); tower(m, -7.4, 4.4, 4.2, 19, k, "flat", 0, roof); pyramid(m, -10.4, -4.4, 1.4, 7.4, 18.9, 3.4, roof, .1)
    f = timber_front(m, 9, [0, 3.0, 5.6], 0, 6, "lime", [(0, 2, 5), (0, 1, 3, 4, 5)], (3, 1.4, 2.3, OAK)); e = timber_front(m, 6, [0, 3.0, 5.6], 4.2, 4, "lime", [(1,), (1, 2)], None, ((0, .2),)); m.turned(90, 5.4, 6.2); gabled(m, -3, 3, -4.5, 4.5, [0, 3.0, 5.6], 4.2, e, e, f, f, roof, jet=0, over=.35); m.pop(); m.turned(0, 9.6, -3.4); f2 = timber_front(m, 6.6, [0, 3.0], 0, 4, "lime", [(0, 2)]); gabled(m, -2.6, 2.6, -3.3, 3.3, [0, 3.0], 3.6, e, e, f2, f2, roof, jet=0, over=.3); m.pop(); chimney(m, 6.4, 7.0, 7, 11.8, .45); return m
