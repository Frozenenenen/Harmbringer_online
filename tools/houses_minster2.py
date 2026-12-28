"""Landmarks 2: town churches and cathedrals between Weser, Saale and Baltic."""
import cv2
import numpy as np
from houses_minster import *
from houses_minster import LEADT, RED


def one_tower(m, kind, roof, spire, w=14, L=22, H=11.6, gh=9, a=4.2, TH=22, top="spire", h=12, rows_=((6, 2, 1.2, 3.4), (11.4, 2, 1.2, 3.4), (16.6, 2, 1.6, 4)), n=5, st=LIGHT, x=0., aisles=None, **kw):
    """Church with a single west tower."""
    y0 = -L / 2 + a; minster(m, kind, w, y0, L / 2 + 2, H, gh, roof, st, n, aisles, **kw); e = a * 1.3 if top == "broach" else h + .5 if top == "saddle" else 0; p = bell(m, 2 * a, TH, kind, list(rows_), st, door=(2.2, 4.4), extra=e); tower(m, x, y0 - a + .2, a, TH, p, top, h, spire, side=bell(m, 2 * a, TH, kind, list(rows_), st, extra=e)); return m


def w_hannover_a():
    """Market church: brick tower with four gables and a small ridge turret instead of a great spire."""
    m = start("brick", 26); roof = roof_panel(m, 24, 10, TILE); cu = sheet(m, 4, 8); w = 13.6; minster(m, "brick", w, -7, 12, 12, 9, roof, n=5); H, a = 25, 4.8; g = 7.4; p = bell(m, 2 * a, H, "brick", [(6.2, 2, 1.3, 3.8), (12.6, 2, 1.3, 4), (18.6, 2, 2.0, 5)], door=(2.6, 5), extra=g + .2); c = tuple(int(v) for v in p.px(a, H + 2.4)); cv2.circle(p.a, c, int(1.5 * p.d), (204., 192., 164.), -1, cv2.LINE_AA); cv2.circle(p.a, c, int(1.2 * p.d), (54., 60., 74.), -1, cv2.LINE_AA); y = -11.6; walls(m, -a, a, y - a, y + a, 0, H, p)
    for t in (0, 90, 180, 270): m.turned(t, 0, y); m.face([(-a, -a, H), (a, -a, H), (0, -a, H + g)], p, [(0, H), (2 * a, H), (a, H + g)], (0, -1, 0)); m.pop()
    nave(m, -a, a, y - a + .05, y + a - .05, H, g - .2, None, None, None, roof, ov=.0); across(m, -a + .05, a - .05, y - a, y + a, H, g - .2, None, None, roof, ov=.0); turret(m, 0, y, H + g - .4, cu, 1.5, 2.6, 7.6); return m


def w_brandenburg_a():
    """St. Catherine's and the cathedral in one: brick hall with rich gables, one tower."""
    m = start("brick", 24); roof = roof_panel(m, 26, 10.4, TILE); cu = sheet(m, 4.6, 9); one_tower(m, "brick", roof, cu, 14.4, 25, 12.4, 9.6, 4.2, 25, "tent", 7, ((6.4, 2, 1.2, 3.6), (12.6, 2, 1.2, 3.6), (19, 2, 1.6, 4)), 6); g = west(m, "brick", 7, 17, LIGHT, (1.8, 3.6), None, None, ((9.4, 5, 2.4), (13, 4, 2.2)))
    for o in (-1, 1): m.turned(90 * o, 0, 6); nave(m, -3.5, 3.5, -9.6, 0, 9.4, 6, mass(m, 9.6, 9.4, "brick"), None, None, roof); m.face([(-3.5, -9.6, 0), (3.5, -9.6, 0), (3.5, -9.6, 9.4), (-3.5, -9.6, 9.4)], g, [(0, 0), (7, 0), (7, 9.4), (0, 9.4)], (0, -1, 0)); stepped(m, -3.5, 3.5, -9.6, -1, 9.4, 7.2, 4, g, .5); m.pop()
    return m


def w_berlin_a():
    """St. Nicholas: fieldstone west block, brick hall choir, one spire."""
    m = start("brick", 26); roof = roof_panel(m, 24, 9.4, TILE); minster(m, "brick", 14, -6, 12, 10.6, 8.4, roof, n=5); b = west(m, "field", 14.6, 13, LIGHT, (2.4, 4.4), None, (8.6, 1.3)); walls(m, -7.3, 7.3, -11, -6, 0, 13, b, mass(m, 5, 13, "field")); across(m, -7.3, 7.3, -11, -6, 13, 3.4, None, None, roof, over=0.); [m.face([(x, -11, 13), (x, -6, 13), (x, -8.5, 16.4)], b, [(0, 8), (5, 8), (2.5, 11.4)], (o, 0, 0)) for x, o in ((-7.3, -1), (7.3, 1))]; p = bell(m, 5.4, 9, "brick", [(1, 2, 1.0, 2.6), (5, 2, 1.1, 2.8)], extra=3.4); lift(m, lambda: tower(m, -4.2, -8.5, 2.7, 9, p, "broach", 13, sheet(m, 3.2, 13.4)), 12.4); return m


def w_rostock_a():
    """St. Mary: enormous west block, transept as long as the nave, copper on the ridge turret."""
    m = start("brick", 22); roof = roof_panel(m, 30, 7.4, TILE); cu = sheet(m, 4, 9); minster(m, "brick", 9.4, -8, 11, 18, 6, roof, aisles=(4.4, 8, 2.6), n=5, trans=(1.6, 15, 9.4)); b = west(m, "brick", 21, 24, LIGHT, (2.8, 6), (2.6, 8.4, 9, (-6.4, 0, 6.4)), None, ((22.6, 12, 2.4),)); walls(m, -10.5, 10.5, -15.4, -8, 0, 24, b, bell(m, 7.4, 24, "brick", [(6, 1, 1.4, 4), (13, 2, 1.3, 4), (19, 2, 1.3, 3)])); across(m, -10.5, 10.5, -15.4, -8, 24, 5, None, None, roof, over=0.); [m.face([(x, -15.4, 24), (x, -8, 24), (x, -11.7, 29)], b, [(0, 12), (7.4, 12), (3.7, 17)], (o, 0, 0)) for x, o in ((-10.5, -1), (10.5, 1))]; turret(m, 0, -11.7, 28.6, cu, 1.8, 3.4, 8); turret(m, 0, 1.6, 23.6, cu, .8, 2, 5); return m


def w_wismar_a():
    """St. Mary by the harbour: brick basilica, the great blunt tower a sea mark."""
    m = start("brick", 22); roof = roof_panel(m, 30, 7.4, TILE); one_tower(m, "brick", roof, roof, 9.4, 31, 17, 6, 5.4, 32, "saddle", 5.4, ((6.4, 2, 1.5, 4.2), (13, 3, 1.3, 4), (19.4, 3, 1.3, 4), (26, 3, 1.5, 4.4)), 6, aisles=(4.8, 8, 2.6)); [m.box((min(o * 5, o * 9.4), -15.6, 0), (max(o * 5, o * 9.4), -9.8, 9), mass(m, 6, 9, "brick"), "u") for o in (-1, 1)]; [bar(m, (o * 9.4, y, 8), (o * 4.8, y, 13.6), .5, m.pier) for o in (-1, 1) for y in np.linspace(-6, 13, 5)]; return m


def w_leipzig_a():
    """St. Thomas: the steepest roof of the town, slim octagonal tower."""
    m = start("lime", 24); roof = roof_panel(m, 30, 13.4, TILE); st = (164, 152, 132); minster(m, "lime", 14, -13, 10, 10.6, 12, roof, st, n=7, tall=(1.6, 2.4, 6), choir=5); q = bell(m, 6, 15, "lime", [(5, 1, 1, 2.4), (10.4, 1, 1.2, 2.6)], st); tower(m, 8.4, 4, 3, 15, q, "flat", 0, roof); t = mass(m, 17, 12, "lime", 0, (6,), st); [t.arch(i * 17 / 8 + .6, z, .95, 2.4, (40, 42, 46)) for i in range(8) for z in (1.6, 7.6)]; cone(m, 8.4, 4, 2.7, 15, 12, t, 8, True, rtop=2.65, under=False, turn=np.pi / 8); cone(m, 8.4, 4, 3.1, 27, 6, roof, 8, True, turn=np.pi / 8); cross(m, 8.4, 4, 33, 1.6); [dormer(m, 0, 7, 10.6, 12, o, 2.2, y, 1.4, 1.0, m.chim, roof, m.chim) for o in (-1, 1) for y in (-8, -2, 4)]; return m


def w_goettingen_a():
    """St. John: two octagonal towers, one a little lower, house of the tower watchman on top."""
    m = start("stone", 24); roof = roof_panel(m, 24, 8.6, TILE); minster(m, "stone", 13, -7, 12, 11, 7.6, roof, n=5); f = west(m, "stone", 16, 15, LIGHT, (2.6, 5.2), (2.4, 7, 6, (0,))); walls(m, -8, 8, -12.6, -7, 0, 15, f, mass(m, 5.6, 15, "stone")); t = mass(m, 17, 15, "stone", 0, (5, 10)); [t.lancet(i * 17 / 8 + .6, z, .95, 2.8, LIGHT) for i in range(8) for z in (1.2, 6, 11)]
    for x, h, s in ((-5, 15, 3.6), (5, 12.6, 9)): cone(m, x, -9.8, 2.8, 15, h, t, 8, True, rtop=2.75, under=False, turn=np.pi / 8); cone(m, x, -9.8, 3.1, 15 + h, s, roof, 8, True, turn=np.pi / 8)
    turret(m, -5, -9.8, 33.2, roof, .8, 1.4, 2.4); return m


def w_halle_a():
    """Market church: the towers of two old churches with one nave between them."""
    m = start("stone", 24); roof = roof_panel(m, 26, 10, TILE); minster(m, "stone", 13, -11, 11, 11.6, 9, roof, n=7, choir=0); a = bell(m, 5.6, 25, "stone", [(5, 1, 1, 2.4), (11, 2, .9, 2.6), (18.4, 2, 1.2, 3.4)], extra=3.6)
    for x in (-4.4, 4.4): tower(m, x, -13.6, 2.8, 25, a, "broach", 13, roof)
    t = mass(m, 15.6, 12, "stone", 0, (6,)); [t.arch(i * 15.6 / 8 + .5, z, .9, 2.6, (40, 40, 42)) for i in range(8) for z in (1.6, 7.6)]; b = bell(m, 5.6, 17, "stone", [(5, 1, 1, 2.4), (11, 2, .9, 2.6)])
    for x in (-4.4, 4.4): tower(m, x, 13.6, 2.8, 17, b, "flat", 0, roof); cone(m, x, 13.6, 2.4, 17, 10, t, 8, True, rtop=2.35, under=False, turn=np.pi / 8); cone(m, x, 13.6, 2.7, 27, 4.6, roof, 8, True, turn=np.pi / 8)
    bar(m, (-2.4, 13.6, 22), (2.4, 13.6, 22), 1.0, m.pier, tb=.5); return m


def w_osnabrueck_a():
    """St. Peter: Romanesque, the south west tower twice as thick as its brother."""
    m = start("stone", 26); roof = roof_panel(m, 24, 7.4, LEADT); minster(m, "stone", 10, -8, 12, 12.6, 5.6, roof, aisles=(4.4, 7, 2.4), n=4, rnd=True, butt=False, trans=(7, 9.8, 8), choir=0); f = west(m, "stone", 5, 16, LIGHT, (2.2, 4.2), None, (9.4, 1.6)); walls(m, -2.4, 2.4, -13, -8, 0, 13.6, f); across(m, -2.4, 2.4, -13, -8, 13.6, 3, None, None, roof, over=0.); p = bell(m, 5, 22, "stone", [(5, 1, .8, 2), (11, 2, .8, 2.2), (16.6, 2, 1.0, 2.8)]); tower(m, -4.8, -10.8, 2.5, 22, p, "tent", 6.4, roof); q = bell(m, 8, 21, "stone", [(5, 1, 1, 2.2), (10.4, 3, .9, 2.4), (15.4, 3, 1.2, 3.2)]); tower(m, 6.4, -10.8, 4, 21, q, "tent", 7.6, roof); c = mass(m, 21, 7, "stone", 0); [c.arch(i * 21 / 8 + .8, 1.8, 1.1, 2.8, (40, 40, 42)) for i in range(8)]; cone(m, 0, 7, 3.5, 13, 7, c, 8, True, rtop=3.45, under=False, turn=np.pi / 8); cone(m, 0, 7, 3.9, 20, 4, roof, 8, True, turn=np.pi / 8); return m


def w_muenster_a():
    """St. Paul: two broad towers, two transepts, the Paradise porch."""
    m = start("stone", 24); roof = roof_panel(m, 30, 7.6, LEADT); minster(m, "stone", 11, -10, 14, 11.6, 5.6, roof, aisles=(4, 6.4, 2.2), n=5, rnd=False, butt=False, trans=(9, 10.6, 8.6)); g = west(m, "stone", 7.6, 18, LIGHT, None, None, (9, 1.7), ((14, 4, 2.4),)); across(m, -10.4, 10.4, -9.6, -2, 11.6, 5, mass(m, 4, 11.6, "stone"), g, roof); twin(m, "stone", 5.6, -13.4, 3.7, 20, "tent", 7, roof, [(5, 1, 1, 2.4), (9.8, 2, 1.0, 2.6), (14.8, 2, 1.4, 3.4)]); f = west(m, "stone", 5, 18, LIGHT, (2.2, 4.2), (2.0, 6.4, 6, (0,))); walls(m, -1.9, 1.9, -15.6, -10, 0, 14, f); saddle(m, -1.9, 1.9, -15.6, -10, 14, 2.4, roof, 0.); P = west(m, "stone", 6, 8.4, LIGHT, (2, 3.6)); m.turned(90); nave(m, -5 - 3, -5 + 3, 0 - 13.6, -9, 5, 3.2, mass(m, 4.6, 5, "stone"), P, None, roof); m.pop(); return m


def w_minden_a():
    """Cathedral with a westwork that ends in one broad bell house."""
    m = start("stone", 26); roof = roof_panel(m, 24, 8.4, TILE); minster(m, "stone", 13.4, -6, 11, 11, 7.6, roof, n=4, tall=(2.6, 2.6, 6.4), trans=(6, 9.6, 8), choir=5); b = west(m, "stone", 13.4, 20, LIGHT, (2.2, 4), None, None, ((8, 7, 2), (12, 8, 2.2), (17.6, 8, 3))); walls(m, -6.7, 6.7, -11.4, -6, 0, 19.4, b, bell(m, 5.4, 19.4, "stone", [(5, 1, .9, 2), (10, 2, .9, 2.2), (15, 2, 1.0, 2.8)])); across(m, -6.7, 6.7, -11.4, -6, 19.4, 4.4, None, None, roof, over=0.); [m.face([(x, -11.4, 19.4), (x, -6, 19.4), (x, -8.7, 23.8)], b, [(0, 8), (5.4, 8), (2.7, 12.4)], (o, 0, 0)) for x, o in ((-6.7, -1), (6.7, 1))]; turret(m, 0, -8.7, 23.4, roof, .8, 1.8, 4); p = west(m, "stone", 7, 8, LIGHT, (2.2, 3.6)); nave(m, -3.5, 3.5, -15.4, -11.4, 4.8, 3, mass(m, 4, 4.8, "stone"), p, None, roof); return m


def w_paderborn_a():
    """Cathedral with the one great tower, pierced by dozens of small windows."""
    m = start("stone", 26); roof = roof_panel(m, 26, 9, TILE); minster(m, "stone", 13.6, -6, 13, 11, 7.8, roof, n=5, tall=(2.6, 2.6, 6.4), trans=(8, 10, 8), choir=0); p = mass(m, 9.6, 26, "stone", 1.0, (6.2, 11, 15.8, 20.6)); portal(p, 4.8, 2.2, 4.2, LIGHT); [(p.arch(1.1 + i * 1.6, z, .95, 1.9, LIGHT), p.arch(1.25 + i * 1.6, z + .1, .65, 1.6, (36, 34, 34))) for i in range(5) for z in (7.4, 12.2, 17, 21.8)]; p.shade(26, .8, .4); p.dirt(2); tower(m, 0, -10.6, 4.8, 26, p, "tent", 11, roof); r = mass(m, 9, 17, "stone"); [r.rect(x, z, .3, 1.2, (34, 32, 32)) for x in (2, 5, 8) for z in (4, 9, 13)]; [round_tower(m, o * 5.4, -6.4, 1.4, 17, r, roof, 3.6, 10) for o in (-1, 1)]; return m


def w_schleswig_a():
    """St. Peter by the Schlei: long brick hall, no tower yet, stepped gables on the transept."""
    m = start("brick", 24); roof = roof_panel(m, 30, 9.4, TILE); cu = sheet(m, 3, 6); f = west(m, "brick", 13, 21, LIGHT, (2.4, 4.6), (2.4, 6.4, 5, (0,)), None, ((13.4, 7, 2.4), (17, 4, 2.4))); minster(m, "brick", 13, -14, 11, 11, 8.6, roof, n=7, choir=5); walls(m, -6.5, 6.5, -14.6, -13.9, 0, 11, f, m.pier); stepped(m, -6.5, 6.5, -14.6, -1, 11, 9.6, 6, f, .6); g = west(m, "field", 8, 19, LIGHT, (2.2, 4.4), None, None, ()); [g.arch(4 + d - .6, z, 1.2, 2.4, LIGHT) for d in (-1.8, 1.8) for z in (6, 10.6)]
    for o in (-1, 1): m.turned(90 * o, 0, 5); nave(m, -4, 4, -11, 0, 11, 6.6, mass(m, 11, 11, "field"), g, None, roof); m.pop()
    turret(m, 0, 5, 19.2, cu, .9, 2.4, 5.4); return m


def w_verden_a():
    """Cathedral with the huge copper roof and a small old tower beside it."""
    m = start("brick", 24); cu = sheet(m, 28, 13); minster(m, "brick", 17, -9, 9, 12.4, 10.4, cu, n=5, choir=7); p = bell(m, 5, 19, "brick", [(4, 1, .8, 1.8), (9, 2, .8, 2), (14, 2, 1.0, 2.6)], extra=4); tower(m, 0, -11.2, 2.5, 21, p, "saddle", 3.6, cu); f = west(m, "brick", 17, 23, LIGHT, None, (2.2, 3.4, 6.4, (-5.4, 5.4)), None, ((14.6, 9, 2.4),)); m.face([(-8.5, -9.1, 0), (8.5, -9.1, 0), (8.5, -9.1, 12.4), (0, -9.1, 22.8), (-8.5, -9.1, 12.4)], f, [(0, 0), (17, 0), (17, 12.4), (8.5, 22.8), (0, 12.4)], (0, -1, 0)); turret(m, 0, 3, 22.4, cu, .8, 2, 4.6); return m
