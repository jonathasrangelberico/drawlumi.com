"""Modelos 3D simples das aulas de rosto e mãos: dão a luz, as sombras e os contornos dos passos.

Uso: uv run --with numpy --with pillow --with scipy --with scikit-image scripts/modelos.py [nome...]
Faz static/aulas/<nome>-<camada>.webp e src/modelos/<nome>.json (contornos em SVG).
Folha de 400 x 400: x para a direita, y para baixo, z para quem vê. Luz de cima, à esquerda.
RAPIDO=1 faz em metade do tamanho, para experimentar.
"""
import json, os, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from skimage.morphology import skeletonize
from skimage.measure import approximate_polygon

RAIZ = Path(__file__).resolve().parent.parent
N = 400 if os.environ.get("RAPIDO") else 800
E = N / 400
F = np.float32
LUZ = np.array([-0.55, -0.6, 0.62], F); LUZ /= np.linalg.norm(LUZ)

# ---- Formas (distância com sinal); p é (n, 3)
def cone(a, b, ra, rb):
    a, b = np.array(a, F), np.array(b, F); ba = b - a; q = float(ba @ ba) or 1.0
    def f(p):
        pa = p - a; h = np.clip(pa @ ba / q, 0, 1)
        return np.linalg.norm(pa - h[:, None] * ba, axis=1) - (ra + (rb - ra) * h)
    return f
def elipsoide(c, r, graus=0):
    c, r = np.array(c, F), np.array(r, F); t = np.radians(graus); co, se = np.cos(t), np.sin(t)
    def f(p):
        q = p - c
        if graus: q = np.stack([q[:, 0] * co + q[:, 1] * se, -q[:, 0] * se + q[:, 1] * co, q[:, 2]], 1)
        k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1)
        return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
    return f
def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def junta(fs, k):
    def f(p):
        d = fs[0](p)
        for g in fs[1:]: d = smin(d, g(p), k)
        return d
    return f
def tira(f, g, k):
    return lambda p: -smin(-f(p), g(p), k)
def cadeia(pts, rs, k=5):
    """Tubo por uma curva suave (Catmull-Rom) que passa em todos os pontos. k: suavidade, de 0 a 14."""
    v = np.array([(*p, r) for p, r in zip(pts, rs)], float); v = np.vstack([2 * v[0] - v[1], v, 2 * v[-1] - v[-2]]); c = []
    for i in range(1, len(v) - 2):
        for t in np.arange(0, 1, 0.25):
            q = 0.5 * (2 * v[i] + (v[i + 1] - v[i - 1]) * t + (2 * v[i - 1] - 5 * v[i] + 4 * v[i + 1] - v[i + 2]) * t ** 2 + (3 * v[i] - v[i - 1] - 3 * v[i + 1] + v[i + 2]) * t ** 3)
            l = v[i] + (v[i + 1] - v[i]) * t; q[3] = l[3]; c.append(l + (q - l) * min(1, k / 9))
    c.append(v[-2]); c = np.array(c); fs = [cone(c[i][:3], c[i + 1][:3], c[i][3], c[i + 1][3]) for i in range(len(c) - 1)]
    def f(p):
        d = fs[0](p)
        for g in fs[1:]: d = np.minimum(d, g(p))
        return d
    return f
def uniao(base, partes, k):
    """Cada parte funde-se com a base, mas não com as outras: os dedos não colam."""
    ks = k if isinstance(k, (list, tuple)) else [k] * len(partes)
    def f(p):
        b = base(p); d = b
        for g, kk in zip(partes, ks): d = np.minimum(d, smin(b, g(p), kk))
        return d
    return f

# ---- Câmara
def grelha():
    c = (np.arange(N, dtype=F) + 0.5) / E
    return np.meshgrid(c, c)
def profundidade(f, zmax=200, zmin=-140):
    x, y = grelha(); p = np.stack([x.ravel(), y.ravel(), np.full(N * N, zmax, F)], 1).astype(F)
    vivo = np.arange(N * N); toca = np.zeros(N * N, bool)
    for _ in range(110):
        d = f(p[vivo]); p[vivo, 2] -= np.maximum(d * 0.85, 0.02)
        bate = d < 0.08; toca[vivo[bate]] = True
        vivo = vivo[~bate & (p[vivo, 2] > zmin)]
        if not len(vivo): break
    z = p[:, 2].reshape(N, N); m = toca.reshape(N, N)
    return np.where(m, z, zmin), m
def normais_sdf(f, p, e=0.6):
    n = np.stack([f(p + np.eye(3, dtype=F)[i] * e) - f(p - np.eye(3, dtype=F)[i] * e) for i in range(3)], 1)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6)
def alisa(n, z, m, vezes):
    """Suaviza as normais sem passar por cima dos saltos de profundidade."""
    a = np.zeros((N, N, 3), F); a[m] = n; pesos = []
    for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)): pesos.append((ax, d, ((np.abs(np.roll(z, d, ax) - z) < 3.2) & m & np.roll(m, d, ax)).astype(F)[..., None]))
    for _ in range(vezes):
        t, w = a.copy(), 1
        for ax, d, q in pesos: t = t + np.roll(a, d, ax) * q; w = w + q
        a = t / w
    a = a[m]; return a / np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-6)
def sombra(f, p, n, passos=34, k=7):
    q = p + n * 2.0; t = np.full(len(p), 1.5, F); s = np.ones(len(p), F)
    for _ in range(passos):
        d = f(q + LUZ * t[:, None]); s = np.minimum(s, k * d / t); t += np.clip(d, 1.5, 14)
    s = np.clip(s, 0, 1); return s * s * (3 - 2 * s)
def oclusao(f, p, n):
    o = 0
    for i, h in enumerate((3, 7, 13, 22, 34)): o = o + (h - f(p + n * h)) * 0.8 ** i / h
    return np.clip(1 - o * 0.42, 0, 1)

# ---- Pormenores da pele: um mapa de alturas por cima do modelo
def dist_linha(pts):
    x, y = grelha(); d = np.full((N, N), 1e6, F)
    for (ax, ay), (bx, by) in zip(pts[:-1], pts[1:]):
        vx, vy = bx - ax, by - ay; h = np.clip(((x - ax) * vx + (y - ay) * vy) / max(vx * vx + vy * vy, 1e-6), 0, 1)
        d = np.minimum(d, np.hypot(x - ax - vx * h, y - ay - vy * h))
    return d
def curva(a, c, b, n=12):
    t = np.linspace(0, 1, n)[:, None]; a, b, c = map(np.array, (a, b, c))
    return [tuple(v) for v in (1 - t) ** 2 * a + 2 * t * (1 - t) * c + t * t * b]
def sulco(pts, larg, fundo):
    return -fundo * np.exp(-(dist_linha(pts) / larg) ** 2)
def pregas(centro, eixo, meia, n=3, passo=4.0, fundo=0.8, dobra=2.0, larg=1.2):
    """Pregas de uma articulação, atravessadas ao dedo."""
    e = np.array(eixo[:2], float); e /= np.linalg.norm(e); t = np.array([-e[1], e[0]]); c = np.array(centro[:2], float); h = 0
    for i in range(n):
        s = (i - (n - 1) / 2) * passo; w = meia * (1 - 0.18 * abs(i - (n - 1) / 2)); o = c + e * s
        h = h + sulco(curva(o - t * w, o + e * dobra * np.sign(s or 1) * 2, o + t * w), larg, fundo)
    return h
def unha(centro, eixo, larg, comp):
    """Devolve (alturas, mancha da unha)."""
    e = np.array(eixo[:2], float); e /= np.linalg.norm(e); x, y = grelha(); dx, dy = x - centro[0], y - centro[1]
    v = dx * e[0] + dy * e[1]; u = -dx * e[1] + dy * e[0]
    r = ((np.abs(u) / larg) ** 3.2 + (np.abs(v) / comp) ** 2.8) ** (1 / 3)
    dentro = 1 / (1 + np.exp(np.minimum((r - 1) * 22, 50))); borda = np.exp(-(np.minimum((r - 1.04) / 0.10, 9) ** 2))
    return 0.5 * dentro - 1.5 * borda, dentro.astype(F), (borda * (v < comp * 0.75)).astype(F)

# ---- Desenho
def riscado(semente, graus=52):
    """Textura de lápis deitado, com riscos numa direção."""
    r = np.random.default_rng(semente).normal(size=(N * 2, N * 2)).astype(F)
    r = nd.gaussian_filter(r, (0.55 * E, 9 * E)); r = nd.rotate(r, graus, reshape=False, order=1)[N // 2:N // 2 + N, N // 2:N // 2 + N]
    return r / r.std()
def contornos(z, m, salto=5.0, minimo=9, extra=None):
    """Linhas onde a profundidade salta: a silhueta e as formas que tapam outras."""
    longe = np.where(m, z, -400); perto = longe - nd.minimum_filter(longe, footprint=nd.generate_binary_structure(2, 1))
    b = perto > salto
    if extra is not None: b &= extra
    b = nd.binary_dilation(b); esq = skeletonize(b); pts = set(map(tuple, np.argwhere(esq))); viz = [(-1, 0), (0, 1), (1, 0), (0, -1), (-1, -1), (-1, 1), (1, 1), (1, -1)]
    grau = lambda q: sum((q[0] + a, q[1] + c) in pts for a, c in viz)
    linhas = []
    while pts:
        ini = next((q for q in pts if grau(q) == 1), None) or next(iter(pts)); l = [ini]; pts.discard(ini)
        while True:
            q = l[-1]; prox = [(q[0] + a, q[1] + c) for a, c in viz if (q[0] + a, q[1] + c) in pts]
            if not prox: break
            if len(l) > 4: v = np.subtract(l[-1], l[-5]); prox.sort(key=lambda s: -np.dot(v, np.subtract(s, q)))
            l.append(prox[0]); pts.discard(prox[0])
        if len(l) > minimo * E: linhas.append(l)
    saida = []
    for l in linhas:
        a = (np.array(l, float) + 0.5) / E; fechada = np.hypot(*(a[0] - a[-1])) < 3 and len(a) > 40
        a = nd.gaussian_filter1d(a, 2.2 * E, axis=0, mode="wrap" if fechada else "nearest")
        if fechada: a = np.vstack([a, a[:1]])
        a = approximate_polygon(a, 0.35)[:, ::-1]
        if len(a) < 3: saida.append("M" + "L".join(f"{x:.0f} {y:.0f}" for x, y in a)); continue
        d = f"M{a[0][0]:.1f} {a[0][1]:.1f}"
        for i in range(1, len(a) - 1): c = (a[i] + a[i + 1]) / 2 if i < len(a) - 2 else a[-1]; d += f"Q{a[i][0]:.1f} {a[i][1]:.1f} {c[0]:.1f} {c[1]:.1f}"
        saida.append(d)
    return saida

def desenha(nome, f, alturas=0, unhas=(), escuro=0, fundo=None, claro=0, linhas=True, forca=1.0, liso=1.0, salto=5.0):
    """forca: peso da sombra projetada."""
    z, m = profundidade(f); x, y = grelha(); p = np.stack([x[m], y[m], z[m]], 1).astype(F); n = alisa(normais_sdf(f, p), z, m, int(liso * 14 * E * E))
    s, o = 1 - forca * (1 - sombra(f, p, n, k=7 * forca ** 2)), oclusao(f, p, n)
    def mapa(v, vazio=0): a = np.full((N, N), vazio, F); a[m] = v; return a
    # pormenores: inclinam a normal
    h = nd.gaussian_filter(np.asarray(alturas + np.zeros((N, N)), F), 0.35 * E); gy, gx = np.gradient(h, 1 / E)
    n2 = n - np.stack([gx[m], gy[m], np.zeros(m.sum(), F)], 1) * np.clip(n[:, 2:3], 0.15, 1); n2 /= np.linalg.norm(n2, axis=1, keepdims=True)
    lamb = lambda v: np.clip((v @ LUZ + 0.12) / 1.12, 0, 1)
    cont = (1 - np.clip(n[:, 2], 0, 1)) ** 2.2 * (0.6 + 0.4 * (n[:, 0] > 0))
    meio = 1 - (0.42 + 0.56 * lamb(n))
    tudo = 1 - (0.2 * o + 0.1 * o * np.clip(n @ np.array([0.7, 0.5, 0.3], F), 0, 1) + 0.72 * lamb(n) * s * (0.55 + 0.45 * o)) + 0.12 * cont
    pele = 1 - (0.17 * o + 0.1 * o * np.clip(n2 @ np.array([0.7, 0.5, 0.3], F), 0, 1) + 0.76 * lamb(n2) * s * (0.5 + 0.5 * o)) + 0.14 * cont
    meia = LUZ + np.array([0, 0, 1], F); meia /= np.linalg.norm(meia); brilho = np.clip(n2 @ meia, 0, 1)
    pele -= 0.09 * brilho ** 18 * s
    pele += np.clip(-(h[m]), 0, 2) * 0.13
    for _, dentro, borda in unhas: pele += -0.05 * dentro[m] * s - 0.34 * dentro[m] * brilho ** 40 * s + 0.2 * borda[m]
    if not np.isscalar(escuro): pele += escuro[m]
    if not np.isscalar(claro): pele -= claro[m]
    sombras = nd.gaussian_filter(mapa(((lamb(n) * s) < 0.3).astype(F)), 1.0 * E) * mapa(np.ones(m.sum(), F))
    borda = nd.gaussian_filter(m.astype(F), 0.45 * E); tex = riscado(3) * 0.5 + riscado(8, 38) * 0.35
    fundo = np.zeros((N, N), F) if fundo is None else fundo
    pasta = RAIZ / "static/aulas"; pasta.mkdir(parents=True, exist_ok=True)
    def grava(camada, esc, tx, fd=False):
        a = mapa(np.clip(esc, 0, 1)); cheio = nd.distance_transform_edt(~m, return_indices=True)[1]; a = a[cheio[0], cheio[1]]
        a = np.clip(a, 0, 1) * borda + (fundo * (1 - borda) if fd else 0)
        a = np.clip(a * (1 + tx * tex), 0, 0.93)
        rgb = 255 - a[..., None] * (255 - np.array([29, 28, 34], F)); Image.fromarray(rgb.astype(np.uint8)).save(pasta / f"{nome}-{camada}.webp", quality=86, method=6)
    grava("sombras", 0.36 * sombras[m] + 0.03, 0.06); grava("meio", 0.4 * meio + 0.6 * np.clip(0.3 * sombras[m] + 0.55 * meio, 0, 1), 0.07)
    grava("volume", np.clip(tudo - 0.06, 0, 1) ** 1.05, 0.08); grava("final", np.clip(pele - 0.06, 0, 1) ** 1.08 * 1.04, 0.09, True)
    if linhas:
        (RAIZ / "src/modelos").mkdir(exist_ok=True); (RAIZ / f"src/modelos/{nome}.json").write_text(json.dumps(contornos(z, m, salto)))
    print(nome, "pronto")

# ---- Mãos
def interp(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def dedo(mcp, pip, dip, ponta, r, k=9):
    """Dedo com articulações ligeiramente mais largas do que os ossos."""
    return cadeia([mcp, interp(mcp, pip, 0.55), pip, interp(pip, dip, 0.5), dip, interp(dip, ponta, .6), ponta], [r * 1.12, r * 1.06, r * 1.08, r * 1.0, r * 0.96, r * 0.93, r * 0.8], k)

def mao_aberta():
    D = {  # mão esquerda vista de costas
        "indicador": [(246, 206, 4), (262, 143, 10), (270, 103, 7), (275, 73, 1)],
        "medio": [(210, 196, 8), (214, 124, 14), (216, 79, 10), (217, 45, 3)],
        "anelar": [(174, 202, 5), (163, 136, 11), (157, 93, 7), (153, 61, 0)],
        "minimo": [(142, 219, -2), (120, 172, 3), (109, 140, 0), (101, 113, -6)],
    }
    R = {"indicador": 16.6, "medio": 17.2, "anelar": 16.2, "minimo": 14}
    P = [(240, 322, -4), (292, 272, 6), (320, 228, 9), (337, 188, 6)]
    base = [elipsoide((196, 268, -6), (61, 76, 21), 4), elipsoide((196, 332, -8), (45, 50, 21)), cone((197, 340, -8), (196, 440, -8), 37, 39), elipsoide((246, 298, -8), (30, 46, 19), 40), elipsoide((150, 288, -10), (21, 52, 18), -4)]
    base += [cone((205 + (D[k][0][0] - 200) * 0.45, 306, 0), D[k][0], 8, R[k] * 0.9) for k in D]
    dedos = [dedo(*D[k], R[k]) for k in D] + [cadeia([P[0], P[1], interp(P[1], P[2], .5), P[2], interp(P[2], P[3], .55), P[3]], [22, 19, 16.6, 17.2, 15.6, 12.5], 9)]
    f = uniao(junta(base, 18), dedos, [15] * 4 + [30])
    h, us = 0, []
    for k in D:
        mcp, pip, dip, pt = D[k]; r = R[k]; e1 = np.subtract(dip, mcp); e2 = np.subtract(pt, dip)
        h = h + pregas(pip, e1, r * 0.7, 4, 3.8, 0.6) + pregas(dip, e2, r * 0.58, 2, 3.2, 0.4, 1.4)
        h = h + 1.0 * np.exp(-(dist_linha([(204 + (mcp[0] - 200) * 0.55, 292), interp(mcp, (204, 292, 0), .12)[:2]]) / 6.5) ** 2)  # tendão
        us.append(unha(interp(dip, pt, 0.84), e2, r * 0.56, r * 0.8))
    e = np.subtract(P[3], P[2]); us.append(unha(np.add(interp(P[2], P[3], .84), (1.5, -1, 0)), e, 9.2, 13)); h = h + pregas(P[2], e, 11, 3, 3.8, 0.6) + pregas(P[1], np.subtract(P[2], P[1]), 9, 2, 4, 0.2)
    h = h + 0.9 * np.exp(-(dist_linha(curva((182, 330), (174, 280), (160, 240))) / 3.4) ** 2) + sulco(curva((172, 374), (196, 379), (220, 373)), 2, 0.25)
    for u in us: h = h + u[0]
    desenha("mao-aberta", f, h, us)

def punho():
    X = [(268, 25), (221, 25.5), (175, 24.5), (134, 21)]; Y = [118, 108, 116, 134]; D = []
    for (x, r), y in zip(X, Y):
        q = r / 25; D.append(dict(r=r, p=[(x + 3, y + 30, -46), (x, y + 4, 34 * q), (x - 2, y + 76 * q, 52 * q), (x, y + 104 * q, 12)]))
    T = [(276, 330, -4), (318, 262, 28), (268, 218, 86), (204, 222, 96)]
    base = junta([elipsoide((205, 214, -24), (100, 96, 40)), elipsoide((262, 296, 2), (48, 62, 40), 30), elipsoide((156, 280, -2), (40, 66, 38), -12), elipsoide((206, 330, -10), (62, 56, 34)), cone((208, 340, -10), (208, 470, -10), 47, 52)], 22)
    dedos = [cadeia([d["p"][0], d["p"][1], interp(d["p"][1], d["p"][2], .5), d["p"][2], d["p"][3]], [d["r"], d["r"] * 1.02, d["r"] * .95, d["r"] * .97, d["r"] * .84], 9) for d in D]
    pol = cadeia([T[0], T[1], interp(T[1], T[2], .55), T[2], interp(T[2], T[3], .6), T[3]], [36, 25, 21, 23, 20, 16], 12)
    f = uniao(base, dedos + [pol], [8, 8, 8, 8, 34]); h = 0
    for d in D:
        a, b, c, e = d["p"]; r = d["r"]; h = h + pregas((b[0], b[1] + 2), (0, 1), r * .62, 3, 4.6, .45) + pregas((c[0], c[1] - 2), (0, 1), r * .66, 2, 4.4, .6)
    ex = np.subtract(T[3], T[2]); h = h + pregas(T[2], ex, 14, 3, 5, .6); u = unha(np.add(interp(T[2], T[3], .9), (0, -4, 0)), ex, 11.5, 17); h = h + u[0]
    h = h + sulco(curva((172, 386), (208, 394), (246, 385)), 2.2, .5) + sulco(curva((178, 379), (208, 386), (240, 378)), 1.8, .25)
    desenha("punho", f, h, [u])

def mao_lapis():
    A, B = np.array((62, 356, 44.)), np.array((262, 30, 6.)); q = lambda t: tuple(A + (B - A) * t)
    lapis = junta([cone(q(.13), q(1.05), 7.4, 7.4), cone(q(0), q(.13), .8, 7.2)], .5)
    I = [(292, 186, -2), (212, 136, 30), (160, 188, 44), (126, 238, 50)]
    P = [(326, 292, 10), (276, 262, 46), (208, 252, 62), (154, 268, 58)]
    M = [(300, 214, -16), (204, 192, -6), (152, 256, 12), (124, 298, 24)]
    AN = [(300, 246, -28), (204, 246, -26), (164, 302, -8), (158, 330, -4)]
    MI = [(306, 280, -34), (224, 290, -36), (194, 334, -22), (194, 354, -20)]
    base = junta([elipsoide((322, 244, -16), (58, 70, 34), -28), elipsoide((330, 292, -4), (54, 44, 34), 30), elipsoide((290, 316, -26), (56, 32, 28), 14), elipsoide((286, 238, -12), (44, 46, 26), -20), cone((350, 290, -12), (480, 372, -12), 42, 50)], 26)
    f0 = uniao(base, [dedo(*I, 18.5), dedo(*M, 18.5), dedo(*AN, 17.5), dedo(*MI, 16), cadeia([P[0], P[1], interp(P[1], P[2], .5), P[2], interp(P[2], P[3], .6), P[3]], [30, 23, 19, 20, 17.5, 14], 11)], [30, 16, 12, 12, 34])
    f = lambda p: np.minimum(f0(p), lapis(p))
    h = pregas(I[1], (-1, .25), 11, 4, 4.4, .55) + pregas(I[2], np.subtract(I[3], I[1]), 11, 2, 3.8, .5) + pregas(P[2], np.subtract(P[3], P[1]), 13, 3, 4.2, .6)
    ui = unha(np.add(interp(I[2], I[3], .84), (-5, -3, 0)), np.subtract(I[3], I[2]), 8, 13.5); up = unha(np.add(interp(P[2], P[3], .86), (0, -4, 0)), np.subtract(P[3], P[2]), 9.6, 15); h = h + ui[0] + up[0]
    desenha("mao-lapis", f, h, [ui, up])

def dedo_perto():
    P = [(96, 520, -40), (150, 268, 16), (196, 140, 4), (226, 50, -24)]; r = 50
    f = cadeia([P[0], interp(P[0], P[1], .55), P[1], interp(P[1], P[2], .5), P[2], interp(P[2], P[3], .6), P[3]], [r * 1.12, r * 1.02, r * 1.1, r * 1.0, r * .98, r * .92, r * .72], 9)
    e1, e2 = np.subtract(P[2], (110, 400, 0)), np.subtract(P[3], P[2]); h = pregas(P[1], e1, 35, 5, 9.5, 0.9, 4.2, 2.6) + pregas(P[1], e1, 26, 8, 6.5, .5, 3, 1.3) + pregas(P[2], e2, 29, 3, 8, 0.6, 3, 2.0) + pregas(P[2], e2, 22, 5, 5, .35, 2, 1.1)
    u = list(unha(interp(P[2], P[3], .8), e2, 28, 39)); u[0] = u[0] * 1.3; u[2] = u[2] * .45
    c, e = np.array(interp(P[2], P[3], .8)[:2]), e2[:2] / np.linalg.norm(e2[:2]); t = np.array([-e[1], e[0]]); lua = nd.gaussian_filter((dist_linha(curva(c - e * 33 - t * 9, c - e * 25, c - e * 33 + t * 9)) < 5).astype(F), 1.6 * E)
    desenha("dedo", f, h + u[0], [u], claro=.13 * lua)

# ---- Rosto
def par(faz): return [faz(-1), faz(1)]
def cabeca():
    f = junta([elipsoide((200, 150, 0), (97, 106, 108)), elipsoide((200, 232, 24), (79, 104, 82))], 30)
    osso = par(lambda s: elipsoide((200 + s * 54, 226, 62), (27, 22, 24), -s * 20)) + par(lambda s: cone((200 + s * 16, 178, 94), (200 + s * 62, 172, 68), 11, 9)) + [elipsoide((200, 322, 78), (27, 19, 18)), elipsoide((200, 286, 84), (36, 26, 18))] + par(lambda s: cone((200 + s * 62, 250, 14), (200 + s * 28, 320, 60), 15, 15))
    f = junta([f] + osso, 24)
    for s in (-1, 1): f = tira(f, elipsoide((200 + s * 44, 200, 118), (27, 15, 24), s * 4), 16)
    bola = par(lambda s: elipsoide((200 + s * 45, 201, 74), (22, 16.5, 20)))
    f = junta([f] + bola, 7)
    f = junta([f, cadeia([(200, 182, 88), (200, 206, 100), (200, 232, 112), (200, 248, 117)], [9, 8.5, 9, 11.5], 14)], 16)
    f = junta([f, elipsoide((200, 250, 119), (13.5, 11.5, 12))] + par(lambda s: elipsoide((200 + s * 16, 254, 103), (9.6, 9, 13), s * 12)), 8)
    f = junta([f, elipsoide((200, 262, 108), (4.5, 5, 10))], 5)
    f = junta([f, cadeia([(171, 289, 82), (188, 285, 95), (200, 286, 98), (212, 285, 95), (229, 289, 82)], [2, 5, 5, 5, 2], 9), cadeia([(174, 291, 83), (190, 296.5, 95), (200, 298, 97), (210, 296.5, 95), (226, 291, 83)], [2, 6.4, 7, 6.4, 2], 9)], 9)
    pesc = junta([cone((200, 290, -16), (200, 420, -22), 50, 54), cone((200, 418, -30), (70, 452, -40), 40, 34), cone((200, 418, -30), (330, 452, -40), 40, 34)], 30)
    orelhas = par(lambda s: elipsoide((200 + s * 93, 216, 2), (11, 27, 18), s * 9))
    return junta([smin_f(f, pesc, 10)] + orelhas, 9)
def smin_f(f, g, k): return lambda p: smin(f(p), g(p), k)
def narinas(cx, cy, e):
    return sum(np.exp(-((dist_linha(curva((cx + q * 13.4 * e, cy + 1.6 * e), (cx + q * 10 * e, cy - 2.6 * e), (cx + q * 5.6 * e, cy + .8 * e))) / (1.9 * e)) ** 4)) for q in (-1, 1))
def rosto():
    desenha("rosto", cabeca(), sulco([(200, 267), (200, 278)], 3, .5), escuro=0.55 * narinas(200, 262.5, 1), forca=0.55)
def nariz():
    g, s, c = cabeca(), 3.1, np.array([200, 226, 0], F)
    f = lambda p: g((p - np.array([200, 200, -330], F)) / s + c) * s
    desenha("nariz", f, 0, escuro=0.8 * narinas(200, 313, s), linhas=False, forca=0.6, liso=3)
def orelha():
    Z = lambda pts, z: [(x, y, w) for (x, y), w in zip(pts, z)]
    helice = Z([(196, 214), (170, 196), (142, 160), (142, 108), (178, 66), (230, 56), (272, 86), (284, 142), (270, 200), (246, 250)], [8, 18, 30, 36, 38, 38, 36, 34, 30, 24])
    anti = Z([(178, 268), (218, 262), (240, 226), (246, 176), (232, 128)], [26, 28, 28, 26, 20]); ramo = Z([(244, 172), (214, 140), (176, 124)], [26, 20, 14])
    f = junta([elipsoide((60, 200, -60), (170, 300, 62)), elipsoide((206, 176, -6), (74, 118, 24), 12)], 26)
    f = junta([f, elipsoide((190, 304, 8), (32, 38, 17), 12), cone((158, 262, 0), (172, 310, 4), 16, 18)], 22)
    f = tira(f, elipsoide((196, 222, 24), (34, 40, 34), 8), 14); f = tira(f, elipsoide((214, 104, 30), (44, 34, 24), 20), 14)
    f = junta([f, cadeia(helice, [7, 9, 10.5, 12, 13.5, 13.5, 13, 12, 11, 9], 12)], 8)
    f = junta([f, cadeia(anti, [14, 13, 12, 11.5, 9], 14), cadeia(ramo, [11, 9, 6], 10), elipsoide((156, 236, 18), (15, 21, 14), -14)], 12)
    f = tira(f, elipsoide((178, 236, 6), (13, 17, 40), 10), 8)
    desenha("orelha", f, 0, forca=0.8, salto=2.6)

MODELOS = {"dedo": dedo_perto, "mao-aberta": mao_aberta, "punho": punho, "mao-lapis": mao_lapis, "nariz": nariz, "rosto": rosto, "orelha": orelha}
if __name__ == "__main__":
    for n in sys.argv[1:] or MODELOS: MODELOS[n]()
