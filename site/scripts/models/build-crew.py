#!/usr/bin/env python3
"""Sculpt the Day Shift crew.

Every body part is a signed distance field built from soft unions of simple
shapes, meshed with marching cubes, simplified and given skin weights, smooth
normals and baked contact shading. Output: public/games/day-shift/crew.bin

  pip install numpy scikit-image fast-simplification
  python3 scripts/models/build-crew.py
"""
import json, struct, sys, os
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

V = lambda *a: np.array(a, dtype=np.float64)

# ---------------------------------------------------------------- distance fields
def cap(p, a, b, ra, rb=None):
    a, b = V(*a), V(*b); rb = ra if rb is None else rb
    ba = b - a; t = np.clip(((p - a) @ ba) / (ba @ ba), 0, 1)
    return np.linalg.norm(p - a - t[:, None] * ba, axis=1) - (ra + (rb - ra) * t)
def ell(p, c, r):
    q = p - V(*c); r = V(*r)
    k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
def turn(p, c, rx=0, ry=0, rz=0):
    q = p - V(*c)
    for ang, (i, j) in ((ry, (2, 0)), (rx, (1, 2)), (rz, (0, 1))):
        if ang:
            s, k = np.sin(-ang), np.cos(-ang); u, v = q[:, i].copy(), q[:, j].copy()
            q[:, i] = u * k - v * s; q[:, j] = u * s + v * k
    return q
def box(p, c, h, r, rx=0, ry=0, rz=0):
    q = np.abs(turn(p, c, rx, ry, rz)) - V(*h) + r
    return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
def tor(p, c, R, r, sx=1., sz=1.):
    q = p - V(*c); l = np.hypot(q[:, 0] / sx, q[:, 2] / sz) - R
    return np.hypot(l * min(sx, sz), q[:, 1]) - r
def cyl(p, c, R, h, r=.004, axis=1, rx=0, ry=0, rz=0):
    q = turn(p, c, rx, ry, rz); o = [i for i in range(3) if i != axis]
    d = np.stack([np.hypot(q[:, o[0]], q[:, o[1]]) - R + r, np.abs(q[:, axis]) - h + r], 1)
    return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(d.max(1), 0) - r
def U(*ds, k=0.):
    d = ds[0]
    for e in ds[1:]:
        if k <= 0: d = np.minimum(d, e)
        else:
            h = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - h * h * k * .25
    return d
def I(*ds, k=0.): return -U(*[-d for d in ds], k=k)
def S(a, b, k=0.): return I(a, -b, k=k)
step = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
mir = lambda p, s: p * V(s, 1, 1)       # model the +x side, reuse it on -x

# ---------------------------------------------------------------- skeleton (rest pose, feet on y=0)
BONES = [('hips', None, (0, .86, 0)), ('spine', 'hips', (0, .98, 0)), ('chest', 'spine', (0, 1.12, 0)),
         ('neck', 'chest', (0, 1.345, -.012)), ('head', 'neck', (0, 1.43, 0))]
for n, s in (('L', 1), ('R', -1)):
    BONES += [('arm' + n, 'chest', (.202 * s, 1.283, -.012)), ('fore' + n, 'arm' + n, (.240 * s, 1.055, -.012)),
              ('hand' + n, 'fore' + n, (.258 * s, .835, .012)),
              ('thigh' + n, 'hips', (.096 * s, .815, 0)), ('shin' + n, 'thigh' + n, (.108 * s, .435, .004)),
              ('foot' + n, 'shin' + n, (.112 * s, .10, -.012)),
              ('eye' + n, 'head', (.0615 * s, 1.547, .1185)), ('lid' + n, 'head', (.0615 * s, 1.547, .1185)),
              ('brow' + n, 'head', (.064 * s, 1.606, .15))]
BONES += [('mouth', 'head', (0, 1.452, .158)), ('smile', 'head', (0, 1.452, .158))]
B = {n: i for i, (n, _, _) in enumerate(BONES)}

# ---------------------------------------------------------------- body
def skull(p):
    return ell(p, (0, 1.578, -.014), (.156, .166, .172))
def head(p):
    m = p.copy(); m[:, 0] = np.abs(m[:, 0])
    d = U(skull(p), ell(p, (0, 1.487, .028), (.122, .108, .122)), k=.10)
    d = U(d, ell(m, (.07, 1.487, .092), (.056, .05, .052)), k=.07)       # cheeks
    d = U(d, ell(p, (0, 1.408, .085), (.052, .036, .046)), k=.06)         # chin
    d = S(d, ell(m, (.0615, 1.547, .162), (.047, .043, .026)), k=.03)      # sockets
    d = U(d, cap(p, (0, 1.575, .146), (0, 1.522, .166), .012, .018), k=.03)
    d = U(d, ell(p, (0, 1.512, .178), (.030, .026, .030)), k=.018)         # nose
    d = U(d, ell(m, (.022, 1.506, .168), (.016, .014, .018)), k=.012)
    ear = ell(m, (.158, 1.528, -.012), (.024, .047, .034))
    ear = S(ear, ell(m, (.182, 1.531, .000), (.016, .028, .019)), k=.014)
    d = U(d, ear, k=.018)
    return U(d, cap(p, (0, 1.30, -.022), (0, 1.43, -.008), .066, .060), k=.035)
def torso(p, belly=0.):
    d = U(ell(p, (0, 1.175, -.012), (.186, .17, .132)), cap(p, (-.145, 1.288, -.016), (.145, 1.288, -.016), .078), k=.09)
    d = U(d, ell(p, (0, 1.02, .002 + belly * .05), (.166 + belly * .035, .15, .126 + belly * .06)), k=.10)
    return U(d, cap(p, (0, .97, 0), (0, .90, 0), .13), k=.06)
def arm(p, s, grow=0.):
    q = mir(p, s)
    d = cap(q, (.202, 1.283, -.012), (.240, 1.055, -.012), .0655 + grow, .052 + grow)
    d = U(d, ell(q, (.221, 1.18, .004), (.057 + grow, .078, .058 + grow)), k=.03)
    return U(d, cap(q, (.240, 1.055, -.012), (.258, .835, .012), .051 + grow, .040 + grow), k=.03)
def pants(p):
    m = p.copy(); m[:, 0] = np.abs(m[:, 0])
    leg = U(cap(m, (.092, .81, -.002), (.108, .44, .006), .094, .070), cap(m, (.108, .44, .006), (.112, .13, -.006), .068, .067), k=.03)
    leg = U(leg, ell(m, (.106, .335, -.024), (.066, .11, .066)), k=.04)
    for y, r in ((.168, .0135), (.128, .014)): leg = U(leg, tor(m - V(.112, 0, -.006), (0, y, 0), .062, r), k=.016)
    leg = U(leg, tor(m - V(.108, 0, .002), (0, .405, 0), .062, .011), k=.02)
    d = U(ell(p, (0, .885, -.004), (.170, .105, .134)), cap(p, (0, .97, 0), (0, .90, 0), .138), k=.05)
    d = U(d, ell(m, (.07, .85, -.055), (.082, .085, .082)), k=.05)
    d = U(d, leg, k=.045)
    return I(d, p[:, 1] - .965, k=.012)
def vest(p, grow):
    d = torso(p) - grow
    q = np.abs(p[:, 0]) - (.022 + np.maximum(p[:, 1] - 1.12, 0) * .40)
    d = np.where(p[:, 2] > -.02, I(d, -q, k=.014), d)
    m = p.copy(); m[:, 0] = np.abs(m[:, 0])
    d = S(d, cap(m, (.208, 1.29, -.012), (.255, 1.16, -.012), .079, .072), k=.014)
    return I(I(d, .985 - p[:, 1], k=.016), p[:, 1] - 1.352, k=.016)
def boot(p, s, sole):
    q = mir(p, s)
    up = U(cap(q, (.112, .165, -.014), (.112, .08, -.014), .070, .062), ell(q, (.113, .06, -.012), (.061, .058, .072)), k=.03)
    up = U(up, ell(q, (.117, .062, .098), (.066, .054, .092)), k=.06)
    up = U(up, tor(q - V(.112, 0, -.014), (0, .178, 0), .058, .014), k=.012)
    if not sole:
        return I(up, .030 - p[:, 1], k=.004)
    flat = q.copy(); flat[:, 1] = .058
    foot = U(ell(flat, (.113, .06, -.012), (.066, .058, .080)), ell(flat, (.117, .06, .098), (.071, .054, .100)), k=.08) - .004
    heel = np.where((p[:, 2] > .015) & (p[:, 2] < .04), .012 - p[:, 1], -p[:, 1])
    return I(I(foot, p[:, 1] - .040, k=.010), heel, k=.006)
def glove(p, s, bare=False):
    q = mir(p, s); g = -.0035 if bare else 0
    d = U(ell(q, (.262, .775, .016), (.032 + g, .056, .049 + g)), box(q, (.262, .752, .014), (.024, .034, .042 + g), .018), k=.03)
    for i, z in enumerate((.050, .024, -.002, -.026)):
        l = (.052, .060, .056, .044)[i]; r = .0165 + g
        a = (.261, .728, z); b = (.258, .728 - l * .55, z * 1.04 + .004); c = (.246, .728 - l, z * 1.02 + .008)
        d = U(d, U(cap(q, a, b, r * 1.04, r), cap(q, b, c, r, r * .92), k=.006), k=.009)
    d = U(d, U(cap(q, (.256, .800, .044), (.250, .764, .078), .021 + g, .019 + g), cap(q, (.250, .764, .078), (.243, .728, .086), .019 + g, .0165 + g), k=.008), k=.02)
    if bare: return U(d, cap(q, (.258, .85, .010), (.260, .80, .014), .036, .034), k=.03)
    cuff = I(cap(q, (.257, .872, .008), (.260, .810, .013), .056, .046), q[:, 1] - .868, k=.012)
    return U(d, cuff, k=.02)

# ---------------------------------------------------------------- hats and hair
def dome(p, g=0.): return ell(p, (0, 1.622, -.012), (.187 + g, .172 + g, .205 + g))
def hardhat(p):
    d = I(dome(p), 1.616 - p[:, 1], k=.012)
    m = p.copy(); m[:, 0] = np.abs(m[:, 0])
    ridge = I(dome(p, .016), np.abs(p[:, 0]) - .020, 1.650 - p[:, 1], k=.014)
    side = I(dome(p, .010), np.abs(m[:, 0] - .068) - .012, 1.670 - p[:, 1], k=.012)
    d = U(d, ridge, side, k=.012)
    brim = ell(p, (0, 1.622, .018), (.209, .034, .245))
    brim = I(brim, 1.613 - p[:, 1], p[:, 1] - 1.633, k=.012)
    return U(d, brim, k=.014)
def lampstrap(p): return I(dome(p, .0165), np.abs(p[:, 1] - 1.668 - (p[:, 2]) * .06) - .013, k=.004)
def lampcase(p):
    return U(cyl(p, (0, 1.685, .198), .038, .021, .010, axis=2, rx=-.12), box(p, (0, 1.681, .176), (.050, .024, .012), .008), k=.008)
def lamplens(p): return cyl(p, (0, 1.6875, .2185), .029, .005, .004, axis=2, rx=-.12)
def hairline(p, front, back, side):
    z = p[:, 2]; y = back + (front - back) * step(-.06, .10, z)
    return y - p[:, 1] - side * step(.10, .15, np.abs(p[:, 0])) * step(.07, -.02, z)
def ears_out(d, p):
    m = p.copy(); m[:, 0] = np.abs(m[:, 0]); return S(d, ell(m, (.166, 1.523, .000), (.030, .052, .040)), k=.014)
def crop(p):
    d = I(skull(p) - .017, hairline(p, 1.648, 1.478, .035), k=.016); return ears_out(d, p)
def quiff(p):
    d = crop(p)
    d = U(d, ell(p, (.018, 1.735, .070), (.115, .050, .085)), k=.05)
    for i in range(5):
        x = -.075 + i * .038; d = U(d, cap(p, (x, 1.725, .06), (x + .022, 1.752 + .012 * (i % 2), .142), .030, .016), k=.022)
    return d
def curls(p):
    d = I(skull(p) - .020, hairline(p, 1.640, 1.470, .03), k=.016); r = np.random.RandomState(4)
    for i in range(46):
        u = i * 2.39996; h = 1 - (i + .5) / 46 * 1.28; w = np.sqrt(max(0, 1 - h * h))
        c = (.158 * w * np.sin(u), 1.590 + .172 * h, -.022 + .172 * w * np.cos(u))
        if c[2] > .085 and c[1] < 1.655: continue
        if c[1] < 1.50: continue
        d = U(d, np.linalg.norm(p - V(*c), axis=1) - (.043 + .008 * r.rand()), k=.012)
    return ears_out(d, p)
def bun(p):
    d = I(skull(p) - .015, hairline(p, 1.660, 1.470, .02), k=.016)
    d = ears_out(d, p); return U(d, ell(p, (0, 1.715, -.150), (.068, .062, .060)), tor(p - V(0, 0, 0), (0, 1.69, -.128), .036, .012), k=.018)
def longhair(p):
    d = I(skull(p) - .022, hairline(p, 1.652, 1.40, .0), k=.02); m = p.copy(); m[:, 0] = np.abs(m[:, 0])
    back = U(cap(m, (.095, 1.60, -.075), (.115, 1.33, -.085), .070, .046), cap(p, (0, 1.60, -.09), (0, 1.31, -.115), .095, .062), k=.06)
    lock = cap(m, (.148, 1.60, .030), (.160, 1.40, .025), .030, .020)
    return U(d, back, lock, k=.04)
def beanie(p):
    d = I(dome(p, -.010), 1.622 - p[:, 1] + .03 * p[:, 2], k=.012)
    d = U(d, I(dome(p, .004), np.abs(p[:, 1] - 1.632 - .03 * p[:, 2]) - .026, k=.012), k=.008)
    return U(d, np.linalg.norm(p - V(0, 1.795, -.02), axis=1) - .034, k=.012)
def ballcap(p):
    d = I(dome(p, -.012), 1.628 - p[:, 1], k=.010)
    bill = I(ell(p, (0, 1.630 , .150), (.120, .040, .150)), p[:, 1] - 1.636 + .16 * (p[:, 2] - .15), 1.624 - .16 * (p[:, 2] - .15) - p[:, 1], k=.008)
    return U(d, bill, np.linalg.norm(p - V(0, 1.776, -.012), axis=1) - .013, k=.010)
def sunhat(p):
    d = I(dome(p, -.008), 1.622 - p[:, 1], k=.012)
    r = np.hypot(p[:, 0], p[:, 2] + .01); y = 1.622 - .10 * (r - .18) + .012 * np.sin(5 * np.arctan2(p[:, 0], p[:, 2]))
    return U(d, I(np.abs(p[:, 1] - y) - .008, r - .345, k=.012), k=.02)
def beard(p):
    d = I(head(p) - .016, p[:, 1] - 1.478 - .5 * np.maximum(np.abs(p[:, 0]) - .07, 0) * 1.4, k=.014)
    d = I(d, -.025 - p[:, 2], 1.385 - p[:, 1], k=.012)
    return S(d, ell(p, (0, 1.452, .165), (.047, .019, .05)), k=.012)
def tash(p):
    m = p.copy(); m[:, 0] = np.abs(m[:, 0])
    return U(cap(m, (.010, 1.485, .164), (.046, 1.474, .148), .0125, .0095), cap(m, (.046, 1.474, .148), (.066, 1.486, .130), .0095, .004), k=.01)
def specs(p):
    m = p.copy(); m[:, 0] = np.abs(m[:, 0]); q = m - V(.0605, 1.553, .166)
    ring = np.hypot(np.hypot(q[:, 0], q[:, 1]) - .046, q[:, 2] + .25 * np.maximum(q[:, 0], 0)) - .0055
    return U(ring, cap(m, (0, 1.560, .170), (.016, 1.560, .168), .005), cap(m, (.106, 1.558, .150), (.162, 1.553, -.01), .0048), k=.004)
def shades(p):
    m = p.copy(); m[:, 0] = np.abs(m[:, 0])
    return U(box(m, (.0605, 1.553, .165), (.050, .033, .008), .008, ry=.18), cap(m, (0, 1.568, .168), (.016, 1.568, .168), .006), cap(m, (.106, 1.560, .152), (.162, 1.555, -.01), .005), k=.006)

# ---------------------------------------------------------------- workwear and extras
def collar(p): return U(tor(p, (0, 1.362, -.014), .074, .0165, 1.02, .98), k=0)
def belt(p):
    r = pants(p) ; return I(torso(p) - .024, np.abs(p[:, 1] - .952) - .023, k=.010)
def buckle(p): return box(p, (0, .952, .154), (.034, .024, .010), .007)
def pouch(p, s):
    q = mir(p, s); d = box(q, (.198, .880, .010), (.034, .066, .068), .020, rz=.10)
    return S(d, box(q, (.204, .955, .010), (.017, .030, .050), .010, rz=.10), k=.008)
def pouchtrim(p, s):
    q = mir(p, s); return box(q, (.226, .868, .010), (.012, .036, .045), .010, rz=.10)
def handles(p): return U(cap(p, (.196, .93, .045), (.205, 1.015, .052), .0125, .0145), cap(p, (.200, .93, -.012), (.212, .990, -.018), .011, .013))
def handles2(p): return U(cap(p, (.198, .93, .015), (.210, 1.030, .016), .010, .0125), box(p, (-.206, .955, .02), (.016, .030, .030), .008))
def kneepad(p):
    m = p.copy(); m[:, 0] = np.abs(m[:, 0])
    d = I(ell(m, (.108, .440, .050), (.060, .080, .046)), .035 - p[:, 2], k=.01)
    return U(d, cap(m, (.078, .440, .092), (.138, .440, .090), .008), k=.02)
def patch(p):
    return I(torso(p) - .0225, box(p, (-.098, 1.235, .13), (.030, .023, .08), .006), k=.003)
def stripe(p):
    m = p.copy(); m[:, 0] = np.abs(m[:, 0])
    d = np.minimum(np.abs(m[:, 0] - .098) - .017, np.abs(p[:, 1] - 1.075) - .017)
    return I(I(vest(p, .0225), d, k=.003), 0 * d - 1)
def apron(p):
    d = I(torso(p) - .022, U(np.abs(p[:, 0]) - .105, 0 * p[:, 0] + 9), -p[:, 2] + .01, k=.012); d = I(d, p[:, 1] - 1.27, k=.012)
    skirt = I(U(torso(p) - .024, pants(p) - .030, k=.05), np.abs(p[:, 0]) - .150, .02 - p[:, 2], k=.014)
    skirt = I(skirt, p[:, 1] - .985, .56 - p[:, 1], k=.012)
    m = p.copy(); m[:, 0] = np.abs(m[:, 0])
    strap = I(torso(p) - .018, np.abs(m[:, 0] - .078) - .012, 1.25 - p[:, 1], k=.006)
    return U(d, skirt, strap, k=.012)
def tie(p):
    d = I(torso(p) - .016, np.abs(p[:, 0]) - (.013 + .022 * step(1.32, 1.02, p[:, 1])), -p[:, 2], k=.005)
    d = I(d, np.abs(p[:, 0]) * .9 + (.985 - p[:, 1]), p[:, 1] - 1.335, k=.005)
    return U(d, box(p, (0, 1.338, .072), (.019, .016, .014), .007), k=.006)
def hood(p):
    return U(ell(p, (0, 1.325, -.125), (.115, .070, .062)), tor(p, (0, 1.352, -.030), .090, .024, 1.05, 1.0), k=.05)
def cuff(p, s):
    q = mir(p, s); return U(I(arm(p, s, .010), np.abs(p[:, 1] - .985) - .019, k=.012))
def sleeve(p, s, y): return I(arm(p, s, .004), y - p[:, 1], k=.010)
def forearm(p, s): return I(arm(p, s, -.006), p[:, 1] - 1.01)
def watch(p):
    q = mir(p, 1); return U(I(arm(p, 1, .006), np.abs(p[:, 1] - .885) - .011, k=.004), cyl(q, (.292, .885, .008), .018, .008, .004, axis=0), k=.003)
def shorts(p): return I(pants(p) - .004 - .012 * step(.60, .50, p[:, 1]), .475 - p[:, 1], k=.012)
def legs(p): return I(U(*[U(cap(mir(p, s), (.098, .60, 0), (.108, .435, .004), .066, .054), cap(mir(p, s), (.108, .435, .004), (.112, .10, -.010), .052, .040), ell(mir(p, s), (.108, .33, -.022), (.049, .09, .050)), k=.03) for s in (1, -1)]), p[:, 1] - .56)
def skirtdress(p):
    r = np.hypot(p[:, 0], p[:, 2] * 1.12); y = p[:, 1]
    d = (r - (.150 + (.965 - y) * .30 + .008 * np.sin(8 * np.arctan2(p[:, 0], p[:, 2])) * step(.9, .6, y))) * .92
    return I(d, y - .965, .52 - y, k=.014)
def shoe(p, s, sole):
    q = mir(p, s)
    up = U(ell(q, (.113, .055, -.018), (.053, .056, .068)), ell(q, (.116, .046, .080), (.056, .040, .092)), k=.05)
    if not sole: return I(up, .022 - p[:, 1], k=.004)
    flat = q.copy(); flat[:, 1] = .05
    return I(I(U(ell(flat, (.113, .055, -.018), (.058, .056, .074)), ell(flat, (.116, .046, .080), (.061, .040, .098)), k=.07), p[:, 1] - .030, k=.008), -p[:, 1], k=.006)

# ---------------------------------------------------------------- face
eyeC = V(.0615, 1.547, .1185)
def eyeball(p, s): return np.linalg.norm(mir(p, s) - eyeC, axis=1) - .0425
def iris(p, s): return I(np.linalg.norm(mir(p, s) - eyeC, axis=1) - .0440, np.hypot(mir(p, s)[:, 0] - eyeC[0], p[:, 1] - eyeC[1]) - .0245, eyeC[2] - p[:, 2], k=.002)
def pupil(p, s): return I(np.linalg.norm(mir(p, s) - eyeC, axis=1) - .0449, np.hypot(mir(p, s)[:, 0] - eyeC[0], p[:, 1] - eyeC[1]) - .0150, eyeC[2] - p[:, 2], k=.002)
def glint(p, s): return np.linalg.norm(p - V(s * .0615 + .0105, 1.5605, .1600), axis=1) - .0062
def lid(p, s):
    q = mir(p, s) - eyeC; r = np.linalg.norm(q, axis=1)
    return I(r - .0468, .0412 - r, .002 - q[:, 1], k=.003)     # upper half shell, turns down to blink
def brow(p, s):
    q = mir(p, s); return U(cap(q, (.032, 1.6015, .1620), (.066, 1.6120, .1530), .0088, .0094), cap(q, (.066, 1.6120, .1530), (.098, 1.6000, .1310), .0094, .0050), k=.008)
mc = V(0, 1.452, .144)
def mouthshape(p, g):
    q = p - mc; w = .052 + g; top = q[:, 1] - .001 - g - 8.5 * q[:, 0] ** 2
    d = np.linalg.norm((q - V(0, .004, 0)) / V(w, .038 + g, 1), axis=1) - 1
    return I(d * .034, top, k=.004)
# The mouth is painted onto the face, so its corners never sink into a cheek.
def onface(p, lift, t): return np.maximum(np.abs(head(p) - lift) - t, .11 - p[:, 2])
def mouth(p): return I(mouthshape(p, 0), onface(p, .0010, .0034), k=.002)
def smile(p):
    q = p - mc; x = np.clip(q[:, 0], -.050, .050); y = -.013 + 10.5 * x ** 2
    return I(np.hypot(q[:, 0] - x, q[:, 1] - y) - .0060 * (1 - .30 * np.abs(x) / .050), onface(p, .0012, .0042), k=.002)
def teeth(p):
    q = p - mc
    return I(mouthshape(p, -.004), -(q[:, 1] - 8.5 * q[:, 0] ** 2 + .0105), onface(p, .0026, .0034), k=.002)
def tongue(p):
    q = p - V(0, 1.424, 0); d = (np.hypot(q[:, 0] / .027, q[:, 1] / .0135) - 1) * .0135
    return I(d, mouthshape(p, -.003), onface(p, .0034, .0034), k=.002)

# ---------------------------------------------------------------- close-up hands (centred on the grip point, fingers toward -Y, palm facing -X)
def handbase(p, fingers, thumb, open_=0):
    d = U(ell(p, (.010, .062, 0), (.030, .056, .048)), box(p, (.010, .040, -.002), (.023, .036, .043), .018), k=.03)
    for (a, b, c, e), r in zip(fingers, (.0165, .0172, .0168, .0150)):
        f = U(cap(p, a, b, r * 1.06, r), cap(p, b, c, r, r * .95), cap(p, c, e, r * .95, r * .84), k=.004); d = U(d, f, k=.008)
    a, b, c = thumb; d = U(d, U(cap(p, a, b, .021, .019), cap(p, b, c, .019, .0165), k=.006), k=.018)
    cuffd = I(cap(p, (.008, .175, 0), (.010, .098, 0), .058, .046), p[:, 1] - .160, k=.012)
    seam = tor(p, (.0095, .112, 0), .047, .006)
    return U(U(d, cuffd, k=.02), seam, k=.006)
def hand_grip(p):
    fs = []
    for z in (.034, .011, -.012, -.033): fs.append(((.020, .012, z), (.004, -.030, z), (-.030, -.030, z), (-.036, -.004, z)))
    return handbase(p, fs, ((.004, .050, .036), (-.022, .022, .046), (-.036, -.004, .040)))
def hand_pinch(p):
    fs = [((.016, .012, .034), (.006, -.034, .036), (-.012, -.064, .020), (-.022, -.082, .006))]
    for i, z in enumerate((.010, -.013, -.034)): fs.append(((.018, .012, z), (.010, -.030, z), (-.022, -.044, z * .9), (-.032, -.020, z * .85)))
    return handbase(p, fs, ((.000, .050, .040), (-.022, .000, .052), (-.027, -.052, .018)))
def hand_point(p):
    fs = [((.016, .012, .034), (.014, -.034, .035), (.010, -.068, .035), (.006, -.098, .034))]
    for z in (.011, -.012, -.033): fs.append(((.020, .012, z), (.004, -.028, z), (-.028, -.026, z), (-.034, -.002, z)))
    return handbase(p, fs, ((.002, .050, .038), (-.020, .018, .050), (-.034, -.008, .040)))

# ---------------------------------------------------------------- weights
def one(n): return lambda p: {B[n]: np.ones(len(p))}
def wtorso(p):
    y = p[:, 1]; a = step(.93, 1.02, y); b = step(1.04, 1.17, y); return {B['hips']: 1 - a, B['spine']: a * (1 - b), B['chest']: a * b}
def whead(p): n = step(1.375, 1.425, p[:, 1] + .25 * np.minimum(p[:, 2], 0) + .3 * np.maximum(p[:, 2], 0)); return {B['neck']: 1 - n, B['head']: n}
def warm(s):
    n = 'L' if s > 0 else 'R'
    def f(p):
        y = p[:, 1]; e = step(1.055 + .050, 1.055 - .050, y); h = step(.858, .812, y); return {B['arm' + n]: 1 - e, B['fore' + n]: e * (1 - h), B['hand' + n]: e * h}
    return f
def wpants(p):
    x, y = p[:, 0], p[:, 1]; t = step(.885, .745, y); k = step(.435 + .055, .435 - .055, y); l = step(-.035, .035, x)
    return {B['hips']: 1 - t, B['thighL']: t * l * (1 - k), B['thighR']: t * (1 - l) * (1 - k), B['shinL']: t * l * k, B['shinR']: t * (1 - l) * k}
def wskirt(p):
    x, y = p[:, 0], p[:, 1]; t = step(.93, .62, y) * .72; l = step(-.12, .12, x); return {B['hips']: 1 - t, B['thighL']: t * l, B['thighR']: t * (1 - l)}
def wapron(p):
    y = p[:, 1]; low = step(.90, .60, y) * .62; l = step(-.12, .12, p[:, 0]); w = wtorso(p); w = {k: v * (1 - low) for k, v in w.items()}
    w[B['thighL']] = low * l; w[B['thighR']] = low * (1 - l); return w
def wboot(s):
    n = 'L' if s > 0 else 'R'
    def f(p): t = step(.165, .085, p[:, 1]); return {B['shin' + n]: 1 - t, B['foot' + n]: t}
    return f

# ---------------------------------------------------------------- parts: name, slot, field, weights, bounds, voxel, triangles (near, far), shading group
P = []
def part(name, slot, f, w, lo, hi, h, tris, far, ao='body', warm=None): P.append(dict(name=name, slot=slot, f=f, w=w, lo=V(*lo), hi=V(*hi), h=h, tris=tris, far=far, ao=ao, warm=warm))
def blush(p):
    m = p.copy(); m[:, 0] = np.abs(m[:, 0]); g = lambda c, r: np.exp(-((m - V(*c)) ** 2).sum(1) / r ** 2)
    return np.clip(.85 * g((.082, 1.492, .135), .036) + .7 * g((0, 1.508, .200), .026) + .55 * g((.172, 1.53, -.01), .04), 0, 1)
H = ((-.21, 1.27, -.20), (.21, 1.76, .23))
part('head', 'skin', head, whead, *H, .0075, 3000, 1000, warm=blush)
for n, f, t, u in (('crop', crop, 900, 320), ('quiff', quiff, 1300, 420), ('curls', curls, 2000, 640), ('bun', bun, 1000, 380), ('long', longhair, 1300, 460)):
    part('hair_' + n, 'hair', f, one('head') if n != 'long' else whead, (-.25, 1.24, -.27), (.25, 1.83, .22), .008, t, u)
part('hat_hard', 'hat', hardhat, one('head'), (-.26, 1.57, -.27), (.26, 1.84, .30), .0075, 2200, 760)
part('hat_strap', 'dark', lampstrap, one('head'), (-.22, 1.61, -.24), (.22, 1.70, .22), .006, 420, 160)
part('lamp_case', 'dark', lampcase, one('head'), (-.07, 1.62, .14), (.07, 1.75, .25), .005, 420, 140)
part('lamp_lens', 'lamp', lamplens, one('head'), (-.05, 1.63, .19), (.05, 1.75, .25), .004, 160, 60)
part('hat_beanie', 'hat', beanie, one('head'), (-.22, 1.57, -.24), (.22, 1.86, .22), .0075, 1000, 360)
part('hat_cap', 'hat', ballcap, one('head'), (-.22, 1.58, -.24), (.22, 1.81, .33), .0065, 1100, 380)
part('hat_sun', 'hat', sunhat, one('head'), (-.38, 1.56, -.39), (.38, 1.81, .37), .0085, 1500, 520)
part('beard', 'hair', beard, one('head'), (-.18, 1.36, -.05), (.18, 1.56, .22), .007, 800, 280)
part('tash', 'hair', tash, one('head'), (-.09, 1.45, .10), (.09, 1.51, .19), .004, 300, 110)
part('specs', 'dark', specs, one('head'), (-.18, 1.49, -.03), (.18, 1.62, .19), .0042, 900, 320)
part('shades', 'dark', shades, one('head'), (-.18, 1.50, -.03), (.18, 1.61, .19), .0050, 700, 260)
T = ((-.27, .86, -.20), (.27, 1.40, .22))
part('shirt', 'shirt', torso, wtorso, *T, .010, 1700, 620)
part('belly', 'shirt', lambda p: torso(p, 1.), wtorso, (-.29, .86, -.20), (.29, 1.40, .28), .010, 1700, 620)
part('collar', 'trim', collar, lambda p: {B['chest']: np.ones(len(p))}, (-.12, 1.32, -.12), (.12, 1.40, .10), .006, 500, 180)
part('vest', 'vest', lambda p: vest(p, .017), wtorso, *T, .0085, 2400, 800)
part('stripe', 'stripe', stripe, wtorso, *T, .0065, 1500, 520)
part('patch', 'trim', patch, wtorso, (-.14, 1.19, .05), (-.05, 1.28, .20), .004, 160, 60)
part('pants', 'pants', pants, wpants, (-.22, .05, -.20), (.22, 1.0, .20), .0095, 2800, 1000)
part('shorts', 'pants', shorts, wpants, (-.24, .44, -.20), (.24, 1.0, .20), .0095, 1700, 640)
part('legs', 'skin', legs, wpants, (-.20, .04, -.12), (.20, .60, .12), .009, 1100, 420)
part('skirt', 'pants', skirtdress, wskirt, (-.34, .49, -.32), (.34, 1.0, .32), .011, 1500, 520)
part('belt', 'belt', belt, one('hips'), (-.25, .91, -.22), (.25, 1.0, .22), .007, 700, 240)
part('buckle', 'metal', buckle, one('hips'), (-.05, .91, .13), (.05, .99, .18), .004, 160, 60)
part('pouches', 'belt', lambda p: U(pouch(p, 1), pouch(p, -1)), one('hips'), (-.27, .78, -.09), (.27, .99, .11), .0075, 1100, 380)
part('pouch_trim', 'trim', lambda p: U(pouchtrim(p, 1), pouchtrim(p, -1)), one('hips'), (-.27, .81, -.06), (.27, .93, .08), .006, 300, 120)
part('handles', 'accent', handles, one('hips'), (.15, .90, -.06), (.25, 1.06, .09), .0045, 420, 150)
part('handles2', 'metal', handles2, one('hips'), (-.25, .90, -.03), (.25, 1.06, .07), .0050, 420, 150)
part('kneepads', 'dark', kneepad, lambda p: {k: v for k, v in wpants(np.column_stack([p[:, 0], np.minimum(p[:, 1], .47), p[:, 2]])).items()}, (-.20, .34, .02), (.20, .54, .12), .007, 700, 240, 'limb')
part('apron', 'trim', apron, wapron, (-.20, .54, -.01), (.20, 1.38, .24), .0085, 1700, 600)
part('tie', 'accent', tie, wtorso, (-.05, .95, .02), (.05, 1.37, .17), .0045, 420, 150)
part('hood', 'shirt', hood, lambda p: {B['chest']: np.ones(len(p))}, (-.15, 1.23, -.21), (.15, 1.41, .10), .008, 700, 260)
for n, s in (('L', 1), ('R', -1)):
    a = lambda lo, hi, s=s: ((min(lo * s, hi * s), max(lo * s, hi * s)))
    x = a(.12, .34)
    part('sleeve' + n, 'shirt', lambda p, s=s: sleeve(p, s, .985), warm_ := warm(s), (x[0], .95, -.11), (x[1], 1.38, .09), .0085, 620, 240, 'limb')
    part('short' + n, 'shirt', lambda p, s=s: sleeve(p, s, 1.115) - .004, warm_, (x[0], 1.08, -.11), (x[1], 1.38, .09), .0085, 420, 170, 'limb')
    part('long' + n, 'shirt', lambda p, s=s: I(arm(p, s, .004), .845 - p[:, 1], k=.01), warm_, (x[0], .82, -.11), (x[1], 1.38, .09), .0085, 780, 300, 'limb')
    part('cuff' + n, 'shirt', lambda p, s=s: cuff(p, s), warm_, (x[0], .95, -.10), (x[1], 1.03, .08), .0065, 300, 110, 'limb')
    part('bare' + n, 'skin', lambda p, s=s: forearm(p, s), warm_, (x[0], .80, -.10), (x[1], 1.04, .08), .0085, 340, 130, 'limb')
    part('barearm' + n, 'skin', lambda p, s=s: I(arm(p, s, -.004), p[:, 1] - 1.16), warm_, (x[0], .80, -.10), (x[1], 1.19, .08), .0085, 480, 180, 'limb')
    part('glove' + n, 'glove', lambda p, s=s: glove(p, s), one('hand' + n), (x[0], .64, -.07), (x[1], .90, .13), .0058, 1300, 440, 'limb')
    part('hand' + n, 'skin', lambda p, s=s: glove(p, s, True), one('hand' + n), (x[0], .64, -.07), (x[1], .90, .13), .0055, 1200, 420, 'limb')
    part('boot' + n, 'boot', lambda p, s=s: boot(p, s, False), wboot(s), (min(.02 * s, .21 * s), 0, -.11), (max(.02 * s, .21 * s), .23, .22), .0075, 900, 320, 'limb')
    part('sole' + n, 'sole', lambda p, s=s: boot(p, s, True), one('foot' + n), (min(.02 * s, .21 * s), -.02, -.12), (max(.02 * s, .21 * s), .06, .23), .006, 480, 180, 'limb')
    part('shoe' + n, 'boot', lambda p, s=s: shoe(p, s, False), one('foot' + n), (min(.03 * s, .20 * s), 0, -.11), (max(.03 * s, .20 * s), .13, .19), .0065, 520, 200, 'limb')
    part('shoesole' + n, 'sole', lambda p, s=s: shoe(p, s, True), one('foot' + n), (min(.03 * s, .20 * s), -.02, -.12), (max(.03 * s, .20 * s), .05, .20), .006, 360, 140, 'limb')
    e = 'eye' + n; X = (min(.008 * s, .118 * s), max(.008 * s, .118 * s))
    part('eye' + n, 'white', lambda p, s=s: eyeball(p, s), one(e), (X[0], 1.495, .065), (X[1], 1.60, .17), .0045, 420, 160, None)
    part('iris' + n, 'iris', lambda p, s=s: iris(p, s), one(e), (X[0], 1.51, .115), (X[1], 1.585, .17), .0025, 200, 80, None)
    part('pupil' + n, 'dark', lambda p, s=s: pupil(p, s), one(e), (X[0], 1.52, .115), (X[1], 1.575, .17), .0021, 140, 60, None)
    part('glint' + n, 'white', lambda p, s=s: glint(p, s), one(e), (s * .0615 - .01, 1.547, .145), (s * .0615 + .026, 1.574, .172), .0020, 60, 24, None)
    part('lid' + n, 'skin', lambda p, s=s: lid(p, s), one('lid' + n), (X[0], 1.539, .060), (X[1], 1.605, .175), .0032, 520, 200, None)
    part('brow' + n, 'brow', lambda p, s=s: brow(p, s), one('brow' + n), (X[0] - .005, 1.578, .11), (X[1] + .005, 1.64, .18), .0032, 200, 80, None)
part('mouth', 'mouth', mouth, one('mouth'), (-.064, 1.400, .105), (.064, 1.485, .180), .0022, 520, 200, None)
part('smile', 'mouth', smile, one('smile'), (-.066, 1.425, .105), (.066, 1.480, .180), .0021, 360, 140, None)
part('teeth', 'white', teeth, one('mouth'), (-.060, 1.425, .105), (.060, 1.482, .184), .0022, 320, 120, None)
part('tongue', 'tongue', tongue, one('mouth'), (-.040, 1.400, .115), (.040, 1.450, .184), .0021, 180, 70, None)
part('watch', 'dark', watch, warm(1), (.20, .85, -.06), (.33, .92, .08), .0045, 420, 0, 'limb')
for n, f in (('grip', hand_grip), ('pinch', hand_pinch), ('point', hand_point)):
    part('close_' + n, 'glove', f, lambda p: {0: np.ones(len(p))}, (-.075, -.125, -.085), (.085, .185, .085), .0038, 3600, 0, 'self')

body = lambda p: np.minimum.reduce([head(p), torso(p), pants(p), hardhat(p), vest(p, .017), belt(p), pouch(p, 1), pouch(p, -1)])
limbs = lambda p: np.minimum.reduce([np.minimum(arm(p, s, .004), boot(p, s, False)) for s in (1, -1)] + [pants(p)] + [glove(p, s) for s in (1, -1)])
bare = lambda p: np.minimum.reduce([head(p), torso(p), pants(p)])

def grad(f, p, e=.0016):
    g = np.stack([f(p + e * V(*np.eye(3)[i])) - f(p - e * V(*np.eye(3)[i])) for i in range(3)], 1)
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)
def mesh(q, tris):
    lo, hi, h = q['lo'], q['hi'], q['h']; n = np.ceil((hi - lo) / h).astype(int) + 1
    ax = [lo[i] + h * np.arange(n[i]) for i in range(3)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
    d = np.concatenate([q['f'](G[i:i + 200000]) for i in range(0, len(G), 200000)]).reshape(n)
    d[0] = np.maximum(d[0], h * .3); d[-1] = np.maximum(d[-1], h * .3); d[:, 0] = np.maximum(d[:, 0], h * .3); d[:, -1] = np.maximum(d[:, -1], h * .3); d[:, :, 0] = np.maximum(d[:, :, 0], h * .3); d[:, :, -1] = np.maximum(d[:, :, -1], h * .3)
    v, f, _, _ = marching_cubes(d, 0., spacing=(h, h, h)); v = v + lo
    if len(f) > tris: v, f = fast_simplification.simplify(v.astype(np.float32), f.astype(np.int32), target_count=tris, agg=4)
    v = v.astype(np.float64); f = np.asarray(f)
    for _ in range(2): v -= grad(q['f'], v) * np.clip(q['f'](v), -.004, .004)[:, None]
    nrm = grad(q['f'], v)
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    if (np.einsum('ij,ij->i', fn, nrm[f[:, 0]]) < 0).mean() > .5: f = f[:, ::-1]
    return v, f, nrm
def shade(q, v, n):
    if q['ao'] is None: return np.ones(len(v))
    field = {'body': body if q['slot'] not in ('hat',) else (lambda p: np.minimum(head(p), torso(p))), 'limb': limbs, 'self': q['f']}[q['ao']]
    if q['name'].startswith('hair') or q['name'] in ('head', 'beard', 'shirt', 'belly', 'pants', 'shorts', 'skirt', 'collar', 'hood'): field = bare
    o = np.zeros(len(v))
    for t, w in ((.012, .28), (.03, .30), (.06, .26), (.12, .22)): o += w * np.clip((t - np.minimum(field(v + n * t), q['f'](v + n * t))) / t, 0, 1.4)
    return np.clip(1 - o * 1.05, .18, 1)

out = dict(bones=[(n, B[p] if p else -1, list(c)) for n, p, c in BONES], parts={}, slots=[])
buf = dict(p=[], n=[], b=[], w=[], i=[]); nv = ni = 0
for q in P:
    if q['slot'] not in out['slots']: out['slots'].append(q['slot'])
    lods = []
    for tris in (q['tris'], q['far']):
        if not tris: lods.append(lods[0]); continue
        v, f, n = mesh(q, tris); w = q['w'](v)
        W = np.zeros((len(v), len(BONES)))
        for k, x in w.items(): W[:, k] += x
        top = np.argsort(-W, 1)[:, :4]; tw = np.take_along_axis(W, top, 1); tw /= tw.sum(1, keepdims=True); tq = np.round(tw * 255).astype(int); tq[:, 0] += 255 - tq.sum(1)
        c = shade(q, v, n); warmth = q['warm'](v) if q['warm'] else np.zeros(len(v))
        buf['p'].append(np.round(v * 16000).astype('<i2')); buf['n'].append(np.column_stack([np.round(n * 127).astype(np.int8).view(np.uint8).reshape(-1, 3), np.round(c * 255).astype(np.uint8)]))
        buf['b'].append(np.where(tq > 0, top, 0).astype(np.uint8)); buf['w'].append(tq.astype(np.uint8))
        buf['i'].append(f.astype('<u2').reshape(-1)); 
        if q['warm']: buf.setdefault('h', []).append((nv, np.round(warmth * 255).astype(np.uint8)))
        lods.append([nv, len(v), ni, f.size]); nv += len(v); ni += f.size
    out['parts'][q['name']] = dict(s=out['slots'].index(q['slot']), l=lods)
    print(q['name'], [x[3] // 3 for x in lods], end='  ', flush=True)
heat = np.zeros(nv, np.uint8)
for a, h in buf.get('h', []): heat[a:a + len(h)] = h
blobs = [np.concatenate(buf['p']).tobytes(), np.concatenate(buf['n']).tobytes(), np.concatenate(buf['b']).tobytes(), np.concatenate(buf['w']).tobytes(), heat.tobytes(), np.concatenate(buf['i']).tobytes()]
off = 0; out['at'] = []
for b in blobs: out['at'].append(off); off += (len(b) + 3) // 4 * 4
out['count'] = [nv, ni]
j = json.dumps(out, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
dest = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/games/day-shift/crew.bin'); os.makedirs(os.path.dirname(dest), exist_ok=True)
with open(dest, 'wb') as fh:
    fh.write(b'CREW' + struct.pack('<I', len(j)) + j)
    for b in blobs: fh.write(b + b'\0' * (-len(b) % 4))
import gzip
with open(dest, 'rb') as fh, open(dest.replace('.bin', '.pack'), 'wb') as gz: gz.write(gzip.compress(fh.read(), 9, mtime=0))
print('\nverts', nv, 'tris', ni // 3, 'bytes', os.path.getsize(dest))
