"""
Perjalanan melewati gapura dan jembatan menuju rumah panggung.
python adegan.py <keluaran> <tegak|lebar|pemandangan> <awal> <akhir> [skala%] [sampel]
"""
from tanaman import *

bentuk = sys.argv[2]
F0, F1 = int(sys.argv[3]), int(sys.argv[4])
SKALA = int(sys.argv[5]) if len(sys.argv) > 5 else 100
SAMPEL = int(sys.argv[6]) if len(sys.argv) > 6 else 40
JUMLAH = 96  # 4 detik, 24 gambar per detik
s = kosongkan()
rad = math.radians
r = random.Random(3)

kb = (22, 150, 0.55)
kayu = bahan("kayu", **KAYU)
ukir, terang, emas, krem = (bahan(n, **b) for n, b in
                            [("ukir", UKIR), ("terang", TERANG), ("emas", EMAS), ("krem", KREM)])
papanan = bahan("papanan", (0.24, 0.105, 0.040), (0.40, 0.195, 0.085), 0.55, (0.6, 9, 9), 0.4, 0.3, acak=0.28, noise=2)
balok = bahan("balok", (0.15, 0.052, 0.017), (0.27, 0.105, 0.036), 0.45, (3, 3, 0.7), 0.6, 0.25, acak=0.15, noise=3)
gelap = bahan("gelap", (0.030, 0.012, 0.006))
genteng = bahan("genteng", (0.19, 0.062, 0.022), (0.35, 0.125, 0.048), 0.6, acak=0.35, noise=3)
kain = bahan("kain", (0.95, 0.87, 0.74), kasar=0.8, tembus=0.2)
daun = bahan_daun("daun")
daun_jauh = bahan("daun-jauh", (0.045, 0.125, 0.020), (0.15, 0.28, 0.045), 0.6, noise=0.8, acak=0.35, kabut=kb)
batang_jauh = bahan("batang-jauh", (0.13, 0.065, 0.03), kasar=0.8, kabut=kb)
padi = bahan("padi", (0.16, 0.30, 0.025), (0.42, 0.46, 0.06), 0.6, noise=1, acak=0.35, kabut=(14, 95, 0.55))
tanah = bahan("tanah", (0.10, 0.17, 0.022), (0.30, 0.36, 0.055), 0.9, noise=0.35, kabut=(14, 120, 0.72))
pematang = bahan("pematang", (0.09, 0.115, 0.025), (0.17, 0.17, 0.05), 0.9, noise=2, kabut=(14, 120, 0.7))


# ---------------------------------------------------------------- pemandangan
def pemandangan():
    jala("tanah", [(-400, -40, 0), (400, -40, 0), (400, 400, 0), (-400, 400, 0)], [(0, 1, 2, 3)], tanah)
    titik = [[], [], []]
    for iy in range(150):
        y = -9 + iy * 0.62
        for sisi in (-1, 1):
            for ix in range(80 if bentuk == "pemandangan" else 44):
                x = sisi * (3.3 + ix * 0.55)
                if ix % 13 == 12 or iy % 21 == 20 or (abs(x) < 8.5 and y > 32):
                    continue
                if bentuk != "pemandangan" and abs(x) > (y + 14) * 0.95 + 4:
                    continue
                titik[r.randrange(3)].append((x + r.uniform(-0.1, 0.1), y + r.uniform(-0.1, 0.1), 0))
    for i, t in enumerate(titik):
        tebar(f"padi{i}", t, data_padi(i, padi), 1.15)
    for iy in range(8):
        for sisi in (-1, 1):
            kotak((26, 0.5, 0.36), pematang, (sisi * 16.4, -9 + (iy * 21 + 20) * 0.62, 0.1), bevel=0.1)
    pohon = [data_pohon(i, daun_jauh, batang_jauh) for i in range(3)]
    kelapa = [data_kelapa(i, daun_jauh, batang_jauh) for i in range(3)]
    for x, y, q in [(-13, 41, 1.25), (13.5, 43, 1.3), (-19, 47, 1.5), (20, 49, 1.55), (-26, 56, 1.6), (27, 55, 1.5),
                    (-9.5, 52, 1.5), (9.5, 54, 1.4), (-34, 62, 1.7), (35, 60, 1.7), (-16, 33, 0.85), (17, 34, 0.9)]:
        objek("pohon", pohon[r.randrange(3)], loc=(x, y, -0.2), rot=(0, 0, r.uniform(0, 6)), sc=(q,) * 3)
    for x, y, q in [(-15.5, 45, 1.25), (16.5, 40, 1.12), (-22.5, 52, 1.35), (24, 46, 1.2), (-11.5, 47, 1.1), (30, 64, 1.5), (-31, 58, 1.4)]:
        objek("kelapa", kelapa[r.randrange(3)], loc=(x, y, -0.2), rot=(0, 0, r.uniform(0, 6)), sc=(q,) * 3)
    for i in range(70):
        x = r.uniform(-75, 75)
        objek("pohon", pohon[r.randrange(3)], loc=(x, r.uniform(72, 104), -1.6), rot=(0, 0, r.uniform(0, 6)), sc=(r.uniform(1.0, 1.7),) * 3)
    # Bukit bergelombang
    for y, t, c, k, sd in [(135, 11, (0.16, 0.25, 0.12), 0.52, 1), (185, 19, (0.20, 0.27, 0.20), 0.62, 2)]:
        m = bahan(f"bukit{sd}", c, tuple(q * 1.35 for q in c), 0.9, noise=0.08, kabut=(0, 1, k, (0.66, 0.64, 0.70)))
        q = random.Random(sd)
        ph = [q.uniform(0, 6) for _ in range(5)]
        v, f = [], []
        n = 160
        for i in range(n + 1):
            x = -230 + 460 * i / n
            h = t * (0.55 + 0.3 * math.sin(x / 31 + ph[0]) + 0.17 * math.sin(x / 13 + ph[1]) + 0.07 * math.sin(x / 5 + ph[2]))
            for j in range(6):
                u = j / 5
                v.append((x + 2 * math.sin(x / 7 + j), y + 34 * u, h * math.sin(u * math.pi / 2) + 0.6 * math.sin(x / 4 + j * 2) * u))
        for i in range(n):
            for j in range(5):
                a = i * 6 + j
                f.append((a, a + 6, a + 7, a + 1))
        jala("bukit", v, f, m, True)
    # Gunung dengan lekuk lereng
    for x, y, t, l, k, sd in [(-96, 330, 74, 135, 0.46, 4), (92, 300, 80, 140, 0.42, 5), (10, 400, 52, 150, 0.62, 6)]:
        m = bahan(f"gunung{sd}", (0.13, 0.19, 0.20), (0.22, 0.27, 0.25), 0.95, noise=0.05, kabut=(0, 1, k, (0.50, 0.44, 0.58)))
        q = random.Random(sd)
        ph = [(q.randrange(5, 34), q.uniform(0, 6), q.uniform(0.3, 1)) for _ in range(9)]
        v, f = [], []
        na, nr = 200, 30
        for j in range(nr + 1):
            u = j / nr
            for i in range(na):
                a = i * math.tau / na
                g = sum(w * abs(math.sin(kk * a / 2 + p + u * 1.6)) ** 0.7 for kk, p, w in ph) / 5
                h = t * (1 - u) ** 1.55 * (1 - 0.0 * g) - t * 0.30 * g * math.sin(math.pi * u ** 0.6)
                d = l * (0.035 + u)
                v.append((d * math.cos(a), d * math.sin(a), h))
        for j in range(nr):
            for i in range(na):
                b = (i + 1) % na
                f.append((j * na + i, j * na + b, (j + 1) * na + b, (j + 1) * na + i))
        jala("gunung", v, f, m, True, loc=(x, y, 0))


# ---------------------------------------------------------------- rumah
tirai, nyala = [], []


def lentera(x, y, z, sc=1.0):
    p = bpy.data.objects.new("lentera", None)
    s.collection.objects.link(p)
    p.location, p.scale = (x, y, z), (sc,) * 3
    kotak((0.03, 0.03, 0.5), gelap, (0, 0, 0.25), bevel=0, induk=p)
    bubut([(0.02, 0.06), (0.10, 0.03), (0.26, -0.08), (0.28, -0.12), (0.2, -0.12)], emas, (0, 0, 0), 6, induk=p)
    bubut([(0.17, -0.12), (0.20, -0.32), (0.16, -0.56)], kaca, (0, 0, 0), 6, induk=p)
    for i in range(6):
        a = i * math.tau / 6
        kotak((0.03, 0.03, 0.47), emas, (0.185 * math.cos(a), 0.185 * math.sin(a), -0.34), bevel=0.005, induk=p)
    bubut([(0.2, -0.56), (0.22, -0.60), (0.12, -0.66), (0.03, -0.70), (0.045, -0.75), (0.01, -0.80)], emas, (0, 0, 0), 6, induk=p)
    return p


kaca = bahan("kaca", (1, 0.62, 0.22), pancar=1.0)


def rumah(Y=34.0):
    Z = 1.7
    kotak((13.6, 8.5, 0.34), balok, (0, Y + 3.4, Z - 0.17), bevel=0.05)
    kotak((13.9, 0.16, 0.42), ukir, (0, Y - 0.86, Z - 0.22), bevel=0.04)
    for i in range(27):
        kotak((0.48, 2.6, 0.06), papanan, (-6.5 + i * 0.5, Y + 0.45, Z + 0.02), bevel=0.012)
    for x in (-6, -3.7, 3.7, 6):
        for y in (0, 6):
            kotak((0.42, 0.42, Z), balok, (x, Y + y - 0.4, Z / 2 - 0.2), bevel=0.04)
            bubut([(0.5, 0), (0.5, 0.25), (0.34, 0.5)], bahan("batu", (0.33, 0.28, 0.23), kasar=0.9), (x, Y + y - 0.4, 0), 8)
    kotak((13, 0.2, 0.2), balok, (0, Y - 0.5, 0.95))
    # Tangga dari jembatan
    for i in range(3):
        kotak((4.2, 0.5, 0.2), papanan, (0, Y - 2.0 + i * 0.42, 1.12 + i * 0.2), bevel=0.03)
    # Tiang dan pagar
    T = 3.5
    for x in (-6.3, -4.2, -2.1, 2.1, 4.2, 6.3):
        kotak((0.27, 0.27, T), balok, (x, Y - 0.55, Z + T / 2), bevel=0.03)
        kotak((0.42, 0.42, 0.3), ukir, (x, Y - 0.55, Z + 0.15), bevel=0.04)
        kotak((0.40, 0.40, 0.16), ukir, (x, Y - 0.55, Z + T - 0.5), bevel=0.04)
        for a in (-1, 1):
            t = [(x + a * (0.12 + 0.62 * u), Y - 0.55, Z + T - 0.95 + 0.72 * math.sin(u * math.pi / 2), 1 - 0.3 * u) for u in (i / 9 for i in range(10))]
            garis("siku", [t], 0.055, ukir)
    for a, b in [(-6.3, -4.2), (-4.2, -2.1), (2.1, 4.2), (4.2, 6.3)]:
        c, w = (a + b) / 2, b - a - 0.27
        for z, h in ((1.02, 0.12), (0.22, 0.10)):
            kotak((w, 0.13, h), ukir if h > 0.1 else balok, (c, Y - 0.55, Z + z), bevel=0.02)
        for i in range(7):
            bubut([(0.035, 0), (0.06, 0.14), (0.03, 0.3), (0.055, 0.46), (0.03, 0.72)], terang, (a + 0.27 + i * (w - 0.14) / 6, Y - 0.55, Z + 0.26), 8)
    # Dinding, jendela, pintu
    W = Y + 2.0
    for i in range(33):
        kotak((0.39, 0.1, T), papanan, (-6.4 + i * 0.4, W, Z + T / 2), bevel=0.02)
    for sx in (-1, 1):
        kotak((1.7, 0.12, 1.75), balok, (sx * 4.2, W - 0.08, Z + 1.75), bevel=0.03)
        kotak((1.36, 0.06, 1.4), hangat, (sx * 4.2, W - 0.13, Z + 1.75), bevel=0)
        for i in range(5):
            kotak((0.05, 0.07, 1.4), ukir, (sx * 4.2 - 0.56 + i * 0.28, W - 0.17, Z + 1.75), bevel=0.01)
        kotak((1.4, 0.07, 0.06), ukir, (sx * 4.2, W - 0.18, Z + 1.75), bevel=0.01)
    kotak((2.9, 0.16, 3.05), balok, (0, W - 0.08, Z + 1.5), bevel=0.04)
    for sx in (-1, 1):
        kotak((1.12, 0.1, 2.6), ukir, (sx * 0.6, W - 0.2, Z + 1.32), bevel=0.03)
        for z, h in ((1.95, 1.0), (0.62, 0.9)):
            kotak((0.78, 0.05, h), hangat if z > 1 else kayu, (sx * 0.6, W - 0.27, Z + z), bevel=0.01)
        for i in range(4):
            kotak((0.035, 0.05, 1.0), terang, (sx * 0.6 - 0.29 + i * 0.195, W - 0.31, Z + 1.95), bevel=0.005)
        bubut([(0.001, 0.07), (0.05, 0.05), (0.06, 0), (0.05, -0.05)], emas, (sx * 0.1, W - 0.3, Z + 1.3), 10)
    # Balok atas dengan ukiran dan lambrekin
    kotak((13.6, 0.26, 0.3), balok, (0, Y - 0.55, Z + T + 0.06), bevel=0.03)
    p = [(-6.6, 0), (6.6, 0)]
    gel = []
    for i in range(23):
        gel.append((6.6 - i * 0.6, -0.36))
    tepi = lengkung(gel, 0.2, 8)
    papan("lambrekin", p + tepi, [], 0.05, ukir, 0.015, loc=(0, Y - 0.74, Z + T + 0.18), rot=(rad(90), 0, 0))
    garis("lambrekin-tepi", [[(x, y, 0.03, 1) for x, y in tepi]], 0.028, terang, loc=(0, Y - 0.76, Z + T + 0.18), rot=(rad(90), 0, 0))
    # Tirai: lipatan bergelombang, terikat di samping
    for sx in (-1, 1):
        induk = bpy.data.objects.new("tirai", None)
        s.collection.objects.link(induk)
        induk.location = (sx * 1.98, Y - 0.3, Z)
        nx, nz = 44, 26
        v, f = [], []
        for j in range(nz + 1):
            u = j / nz
            z = 3.42 * (1 - u)
            ikat = math.exp(-((u - 0.62) / 0.20) ** 2)
            lebar = 1.98 * (1 - 0.70 * ikat - 0.34 * max(0, u - 0.62))
            for i in range(nx + 1):
                q = i / nx
                v.append((-sx * lebar * q, 0.085 * math.sin(q * 34 + 1.2 * math.sin(u * 2)) * (0.5 + 0.5 * q) - 0.10 * ikat, z - 0.26 * ikat * q * (1 - q) * 3 + 0.12 * math.sin(q * math.pi) * (1 - u) * -1))
        for j in range(nz):
            for i in range(nx):
                a = j * (nx + 1) + i
                f.append((a, a + 1, a + nx + 2, a + nx + 1))
        jala("kain", v, f, kain, True, induk=induk)
        tirai.append(induk)
    for sx in (-1, 1):
        lentera(sx * 3.15, Y - 0.75, Z + T - 0.45, 1.35)
        d = bpy.data.lights.new("lampu", "POINT")
        d.color, d.shadow_soft_size = (1, 0.55, 0.2), 0.3
        objek("lampu", d, loc=(sx * 3.15, Y - 1.3, Z + T - 0.9))
        nyala.append((d, 130))
    d = bpy.data.lights.new("dalam", "AREA")
    d.size, d.color = 3, (1, 0.6, 0.28)
    objek("dalam", d, loc=(0, Y + 0.4, Z + T - 0.3))
    nyala.append((d, 170))

    # Atap bawah: menyapu lebar dengan ujung terangkat (julang ngapak)
    def atap(u, v):
        w = 3.5 + 5.6 * (1 - v) ** 1.7
        return Vector((u * w, Y - 2.2 + 3.5 * v, 5.05 + 3.35 * v ** 1.3 + 0.75 * abs(u) ** 5 * (1 - v) ** 1.5))
    bv, bf = [], []
    for j in range(17):
        for i in range(41):
            bv.append(tuple(atap(-1 + i / 20, j / 16) - Vector((0, 0, 0.12))))
    for j in range(16):
        for i in range(40):
            a = j * 41 + i
            bf.append((a, a + 1, a + 42, a + 41))
    jala("bawah-atap", bv, bf, gelap, True)
    # Satu genteng: lengkung kecil
    gv, gf = [], []
    for y in (0, 1):
        for i in range(7):
            a = math.pi * i / 6
            gv.append((-0.19 * math.cos(a), y * 0.40, 0.085 * math.sin(a) + (0.03 if y == 0 else 0)))
    for i in range(6):
        gf.append((i, i + 1, i + 8, i + 7))
    gf.append((0, 1, 2, 3, 4, 5, 6))
    gm = bpy.data.meshes.new("genteng")
    gm.from_pydata(gv, [], gf)
    gm.materials.append(genteng)
    baris = 19
    for j in range(baris):
        v0 = j / baris
        w = 2 * (3.5 + 5.6 * (1 - v0) ** 1.7)
        n = int(w / 0.34)
        for i in range(n):
            u = -1 + 2 * (i + 0.5) / n
            p0, p1, p2 = atap(u, v0), atap(u, min(1, v0 + 0.05)), atap(min(1, u + 0.02), v0)
            naik, kanan = (p1 - p0).normalized(), (p2 - p0).normalized()
            if u > 0.97:
                kanan = (p0 - atap(u - 0.02, v0)).normalized()
            tegak = kanan.cross(naik).normalized()
            m = Matrix((kanan, tegak.cross(kanan), tegak)).transposed().to_4x4()
            m.translation = p0 - naik * 0.10 + tegak * r.uniform(0, 0.015)
            o = objek("genteng", gm)
            o.matrix_world = m
    # Bubungan samping dan lisplang
    for sx in (-1, 1):
        t = [(*(atap(sx, v) + Vector((0, 0, 0.10))), 1) for v in (i / 14 for i in range(15))]
        ujung = Vector(t[0][:3])
        ekor = [(ujung.x + sx * q * 0.55, ujung.y - 0.04, ujung.z + 0.55 * q * q, 1 - q * 0.75) for q in (1, 0.75, 0.5, 0.25)]
        garis("bubungan", [ekor + t], 0.15, balok, res=3)
    t = [(*(atap(-1 + i / 30, 0) + Vector((0, -0.10, -0.06))), 1) for i in range(61)]
    garis("lisplang", [t], 0.11, ukir)
    garis("lisplang2", [[(x, y - 0.09, z + 0.03, 1) for x, y, z, _ in t]], 0.035, terang)
    # Segitiga depan berukir
    G = Y + 1.05
    cusp = [(3.75, 0), (0, 3.55), (-3.75, 0)]
    sisi = lengkung(cusp, 0.30, 26)
    luar = sisi
    papan("tebeng", luar, [], 0.12, kayu, 0.02, loc=(0, G, 8.18), rot=(rad(90), 0, 0))
    k = 0.74
    kecil = [(x * k, 0.26 + y * k * 0.92) for x, y in sisi]
    p = bpy.data.objects.new("ukiran", None)
    s.collection.objects.link(p)
    p.location, p.rotation_euler = (0, G - 0.06, 8.18), (rad(90), 0, 0)
    ukiran(kecil, [], 0.5, 4, 0.02, ukir, terang, [(0, 0.85), (-0.95, 0.6), (0.95, 0.6), (0, 1.7)], kecil=0.16, induk=p)
    for g, tb, m, z in [(1.0, 0.17, balok, 0.06), (0.90, 0.05, krem, 0.09)]:
        garis("pinggir", [[(x * g, y * g + (1 - g) * 0.95, z, 1) for x, y in sisi]], tb, m, induk=p)
    garis("alas", [[(-3.8, 0, 0.1, 1), (3.8, 0, 0.1, 1)]], 0.13, balok, induk=p)
    # Capit hurang: dua tanduk menyilang di puncak
    for sx in (-1, 1):
        t = [(sx * (-0.42 + 1.25 * u), 3.15 + 1.5 * u - 0.25 * u * u, 0.12, 1.1 - 0.85 * u) for u in (i / 12 for i in range(13))]
        t = [(x + sx * -0.22 * math.sin(math.pi * i / 12), y, z, w) for i, (x, y, z, w) in enumerate(t)]
        garis("capit", [t], 0.13, balok, induk=p)
    bubut([(0.001, 0.26), (0.10, 0.18), (0.16, 0.05), (0.10, -0.08), (0.001, -0.1)], emas, (0, G - 0.25, 8.18 + 3.62), 12)
    # Sisi atap atas ke belakang
    for sx in (-1, 1):
        v = [(x, G + 0.1, 8.18 + y) for x, y in sisi if x * sx >= 0] + [(x, G + 6, 8.18 + y) for x, y in sisi if x * sx >= 0]
        n = len(v) // 2
        jala("sisi", v, [(i, i + 1, i + n + 1, i + n) for i in range(n - 1)], genteng, True)


hangat = bahan("hangat", (1, 0.52, 0.17), pancar=0.6)


# ---------------------------------------------------------------- jembatan & gapura
def jembatan():
    y = -14.0
    while y < 32.4:
        w = 0.40 + r.uniform(-0.02, 0.02)
        kotak((5.3, 0.38, 0.12), papanan, (r.uniform(-0.03, 0.03), y + w / 2, 0.94 + r.uniform(-0.006, 0.006)), (0, 0, r.uniform(-0.004, 0.004)), 0.02)
        y += w
    for sx in (-1, 1):
        kotak((0.3, 46, 0.4), balok, (sx * 2.5, 9.2, 0.75), bevel=0.04)
        n = 0
        y = -13.0
        while y < 32:
            tiang(sx * 2.62, y, n)
            if y + 3.6 < 33:
                pagar(sx * 2.62, y + 1.8)
            y += 3.6
            n += 1


_pagar = None


def tiang(x, y, n):
    kotak((0.46, 0.46, 1.55), balok, (x, y, 1.7), bevel=0.04)
    kotak((0.30, 0.03, 0.9), kayu, (x, y - 0.235, 1.65), bevel=0.01)
    bubut([(0.02, 0), (0.09, 0.10), (0.02, 0.24), (0.07, 0.36), (0.02, 0.5)], terang, (x, y - 0.25, 1.42), 8)
    for z, w in ((1.02, 0.62), (2.46, 0.62)):
        kotak((w, w, 0.13), ukir, (x, y, z), bevel=0.03)
    kotak((0.50, 0.50, 0.10), terang, (x, y, 2.57), bevel=0.03)
    bubut([(0.16, 0), (0.24, 0.05), (0.30, 0.22), (0.27, 0.27), (0.2, 0.22)], krem, (x, y, 2.62), 14)
    rangkaian((x, y, 2.82), 0.60, n + (100 if x > 0 else 0), 7, 15, daun)


def pagar(x, y):
    """Panel pagar 3,2 m. Isi ukirannya dibuat sekali, lalu disalin."""
    global _pagar
    for z, h, m in ((2.22, 0.17, balok), (2.33, 0.07, terang), (1.18, 0.14, balok)):
        kotak((0.24 if h > 0.1 else 0.3, 3.2, h), m, (x, y, z), bevel=0.02)
    if _pagar is None:
        luar = [(-1.55, 0), (1.55, 0), (1.55, 0.86), (-1.55, 0.86)]
        p = bpy.data.objects.new("contoh", None)
        s.collection.objects.link(p)
        ukiran(luar, [], 0.40, 21, 0, ukir, terang, [(-0.42, 0.43), (0.42, 0.43), (-1.15, 0.45), (1.15, 0.45)], induk=p)
        _pagar = [o for o in p.children]
        for o in _pagar:
            o.hide_render = True
    p = bpy.data.objects.new("pagar", None)
    s.collection.objects.link(p)
    p.location, p.rotation_euler = (x, y, 1.28), (rad(90), 0, rad(90 if x > 0 else -90) * -1)
    for o in _pagar:
        c = o.copy()
        c.hide_render = False
        c.parent = p
        s.collection.objects.link(c)


_gapura = None


def gapura(y, sc=1.0):
    """Gerbang ukir dengan lubang berlekuk."""
    global _gapura
    p = bpy.data.objects.new("gapura", None)
    s.collection.objects.link(p)
    p.location, p.rotation_euler, p.scale = (0, y, 0.9), (rad(90), 0, 0), (sc,) * 3
    if _gapura:
        for o in _gapura:
            c = o.copy()
            c.parent = p
            s.collection.objects.link(c)
        return
    kanan = [(2.55, 0), (2.75, 1.5), (2.72, 3.0), (2.45, 4.4), (1.75, 5.55), (0.85, 6.25), (0, 7.05)]
    t = lengkung(kanan, [-0.12, -0.24, -0.26, -0.28, -0.26, 0.14], 20)
    lubang = t + [(-x, yy) for x, yy in reversed(t[:-1])]
    luar = [(-6.8, 0), (-6.8, 11), (6.8, 11), (6.8, 0)]
    bidang = luar[:2] + luar[2:] + [(2.55, 0)] + t[1:] + [(-x, yy) for x, yy in reversed(t[:-1])]
    c = papan("gapura", bidang, [], 0.45, kayu, 0.04, induk=p)
    # Ukiran hanya di sisi kanan, sisi kiri cerminannya.
    dalamnya = [(x + (0.36 if x > 0.05 else 0.2), yy + (0.30 if yy > 4 else 0)) for x, yy in t]
    dalamnya[-1] = (0.12, 7.5)
    sisi = dalamnya + [(0.12, 10.9), (6.6, 10.9), (6.6, 0.1)]
    ukiran(sisi, [], 0.72, 12, 0.26, ukir, terang, [(3.95, 5.9), (1.5, 8.0), (4.0, 2.4), (3.9, 8.9)], kecil=0.24, induk=p)
    garis("bibir", [[(x, yy, 0.24, 1) for x, yy in lubang]], 0.10, krem, induk=p)
    g = [(x + 0.2 * (1 if x > 0 else -1), yy + 0.16 * min(1, max(0, (yy - 3) / 3)), 0.27, 1) for x, yy in lubang]
    garis("bibir2", [g], 0.05, emas, induk=p)
    for o in list(p.children):
        if o.name.startswith(("batang", "terang", "bubut")):
            q = o.copy()
            q.parent = p
            q.scale = (-o.scale.x, o.scale.y, o.scale.z)
            q.location = (-o.location.x, o.location.y, o.location.z)
            s.collection.objects.link(q)
    for o in p.children:
        o.visible_shadow = False
    _gapura = list(p.children)


# ---------------------------------------------------------------- susun
pemandangan()
rumah()
langit = dunia((1.0, 0.74, 0.44), (0.42, 0.62, 0.90), 0.85)
e = langit.color_ramp.elements.new(0.16)
e.color = (1.0, 0.78, 0.56, 1)
e = langit.color_ramp.elements.new(0.34)
e.color = (0.86, 0.80, 0.82, 1)
matahari(4.0, (rad(46), 0, rad(-24)), (1, 0.84, 0.64), 0.06)

cam = bpy.data.cameras.new("kamera")
cam.sensor_fit = "HORIZONTAL"
cam.clip_end = 1000
k = s.camera = objek("kamera", cam, rot=(rad(90), 0, 0))
s.render.use_persistent_data = True
s.cycles.samples = SAMPEL
s.cycles.use_adaptive_sampling = True
s.render.resolution_percentage = SKALA
s.render.fps = 24


def halus(u):
    u = max(0, min(1, u))
    return u * u * u * (u * (u * 6 - 15) + 10)


if bentuk == "pemandangan":
    # Kaki sampul: sawah, gunung, dan rumah di kanan, dengan langit transparan.
    s.render.film_transparent = True
    sempit = len(sys.argv) > 7
    s.render.resolution_x, s.render.resolution_y = (900, 620) if sempit else (2000, 640)
    cam.angle = 2 * math.atan(0.52 if sempit else 0.95)
    cam.shift_y = 0.10 if sempit else 0.045
    k.location = (-10.5 if sempit else -23, 1.0 if sempit else -6, 5.4)
    for t in tirai:
        t.scale = (0.48, 1, 1)
    for d, kuat in nyala:
        d.energy = kuat
    kaca.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 5
    hangat.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 1.6
    s.render.filepath = f"{KELUAR}/sampul-{'sempit' if sempit else 'lebar'}.png"
    bpy.ops.render.render(write_still=True)
else:
    jembatan()
    gapura(-4.0)
    gapura(3.2)
    if bentuk == "tegak":
        s.render.resolution_x, s.render.resolution_y = 720, 1200
        cam.angle = 2 * math.atan(0.365)
        cam.shift_y = -0.20
    else:
        s.render.resolution_x, s.render.resolution_y = 1280, 800
        cam.angle = 2 * math.atan(0.66)
        cam.shift_y = -0.015
    for f in range(1, JUMLAH + 1):
        u = (f - 1) / (JUMLAH - 1)
        # Mulai pelan, melaju di tengah, lalu berhenti lembut di depan rumah.
        m = 0.35 * (1 - (1 - u) ** 2) + 0.65 * halus(u ** 0.85)
        k.location = (0.22 * math.sin(u * math.tau) * (1 - u), -12.4 + (18.4 if bentuk == "tegak" else 20.4) * m, 3.05 + 0.10 * math.sin(u * math.pi * 3) * (1 - u))
        k.keyframe_insert("location", frame=f)
        b = halus((u - 0.42) / 0.5)
        for t in tirai:
            t.scale = (1.0 - 0.52 * b, 1, 1)
            t.keyframe_insert("scale", frame=f)
        c = halus((u - 0.5) / 0.4)
        for d, kuat in nyala:
            d.energy = kuat * (0.08 + 0.92 * c)
            d.keyframe_insert("energy", frame=f)
        for mt, kuat in ((kaca, 5.0), (hangat, 1.6)):
            i = mt.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"]
            i.default_value = kuat * (0.12 + 0.88 * c)
            i.keyframe_insert("default_value", frame=f)
    for f in range(F0, F1 + 1):
        s.frame_set(f)
        # Skala di atas 100 dipakai untuk gambar diam terakhir yang lebih tajam.
        s.render.filepath = f"{KELUAR}/{bentuk}-{f:03d}.png" if SKALA <= 100 else f"{KELUAR}/{bentuk}-akhir.png"
        bpy.ops.render.render(write_still=True)
