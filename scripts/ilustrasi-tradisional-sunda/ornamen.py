"""Ukiran sudut dan tepi bawah. Jalankan: python ornamen.py <folder keluaran> <nama>"""
from tanaman import *

mana = sys.argv[2]
s = kosongkan()
kayu, ukir, terang, emas, krem = (bahan(n, **b) for n, b in
                          [("kayu", KAYU), ("ukir", UKIR), ("terang", TERANG), ("emas", EMAS), ("krem", KREM)])
dunia((1, 0.93, 0.85), (1, 0.97, 0.92), 0.55)
matahari(2.6, (math.radians(-38), math.radians(-34), 0), (1, 0.9, 0.76), 0.12)


def tepi_dalam(tepi, geser):
    n = []
    for i in range(3, len(tepi) - 3):
        (ax, ay), (bx, by) = tepi[i - 3], tepi[i + 3]
        d = math.hypot(bx - ax, by - ay) or 1
        n.append((tepi[i][0] - (by - ay) / d * geser, tepi[i][1] + (bx - ax) / d * geser))
    return n


def berukir(luar, tepi, besar, seed, awal):
    papan("alas", luar, [], 0.10, kayu, 0.03)
    # Ukiran berhenti sebelum garis tepi.
    n = tepi_dalam(tepi, GESER * 1.55)
    k = luar.index(tepi[0])
    bidang = luar[:k] + n + luar[k + len(tepi):]
    ukiran(bidang, [], besar, seed, 0.07, ukir, terang, awal)
    garis("tepi", [[(x, y, 0.07, 1) for x, y in tepi]], 0.050, krem)
    garis("tepi2", [[(x, y, 0.075, 1) for x, y in tepi_dalam(tepi, GESER)]], 0.030, emas)


if mana == "sudut":
    # Seperempat gapura: kiri atas. Pojok (0,0), melebar ke kanan dan ke bawah.
    GESER = 0.13
    cusp = [(0, -7.2), (0.62, -5.9), (0.95, -4.6), (1.75, -3.45), (2.85, -2.55), (4.05, -1.75), (5.0, -0.62)]
    tepi = lengkung(cusp, [-0.20, -0.26, -0.27, -0.25, -0.22, 0.12])
    tepi = [(x, y) for x, y in tepi]
    luar = [(-0.3, 0.3), (-0.3, -7.2), *tepi, (5.0, 0.3)]
    berukir(luar, tepi, 0.60, 5, [(1.35, -1.2), (0.45, -4.2), (3.6, -0.7)])
    potret_datar(f"{KELUAR}/sudut.png", 5.0, 7.2, 900, 64, (2.5, -3.6))
elif mana == "pojok":
    # Seperti "sudut", tetapi kedua ujungnya habis di tepi layar.
    GESER = 0.13
    cusp = [(-0.1, -6.9), (0.75, -5.5), (1.25, -4.2), (2.15, -3.1), (3.25, -2.2), (4.5, -1.35), (5.7, 0.1)]
    tepi = lengkung(cusp, [-0.24, -0.26, -0.27, -0.25, -0.24, -0.22])
    luar = [(-0.3, 0.3), (-0.3, -6.9), *tepi, (5.7, 0.3)]
    berukir(luar, tepi, 0.60, 9, [(1.35, -1.2), (0.45, -4.0), (3.6, -0.6)])
    potret_datar(f"{KELUAR}/pojok.png", 6.0, 7.0, 900, 64, (3.0, -3.5))
elif mana == "bawah":
    # Gelombang di tepi bawah, bisa disambung ke samping.
    GESER = -0.13
    cusp = [(-0.0, 1.5), (1.3, 0.95), (2.7, 0.75), (4.0, 1.1), (5.0, 1.75)]
    tepi = lengkung(cusp, [0.24, 0.24, 0.24, 0.24])
    luar = [(-0.3, -0.3), (-0.3, 1.5), *tepi, (5.3, 1.75), (5.3, -0.3)]
    berukir(luar, tepi, 0.46, 8, [(0.75, 0.6), (3.4, 0.35)])
    potret_datar(f"{KELUAR}/bawah.png", 5.0, 2.3, 900, 64, (2.5, 1.15))
elif mana == "bunga":
    # Rangkaian kamboja untuk sudut bawah: rimbun di pojok, menipis ke samping.
    d = bahan_daun()
    r = random.Random(4)
    for i in range(46):
        a = r.uniform(0.02, math.pi / 2 - 0.02)
        q = r.uniform(0.4, 2.2)
        objek("d", data_daun(d, 1.0, 0.24), loc=(q * math.cos(a) * 1.1, q * math.sin(a) * 0.9, -0.3 + r.uniform(0, 0.4)),
              rot=(r.uniform(-0.2, 0.5), r.uniform(-0.4, 0.4), a - math.pi / 2 + r.uniform(-0.8, 0.8)), sc=(r.uniform(0.8, 1.35),) * 3)
    for x, y, q in [(0.75, 0.70, 0.78), (1.75, 0.55, 0.66), (0.62, 1.75, 0.64), (1.55, 1.42, 0.56), (2.62, 0.42, 0.50), (0.38, 2.55, 0.46), (2.35, 1.15, 0.36), (1.2, 2.25, 0.34)]:
        objek("b", data_bunga(), loc=(x, y, 0.55 + q * 0.4), rot=(r.uniform(-0.4, 0.15), r.uniform(-0.2, 0.4), r.uniform(0, 6)), sc=(q,) * 3)
    for x, y, a in [(2.85, 0.95, -1.2), (1.95, 1.85, -0.7), (0.95, 2.75, -0.2)]:
        objek("k", data_bunga(0.75), loc=(x, y, 0.4), rot=(-0.9, 0, a), sc=(0.32,) * 3)
    potret_datar(f"{KELUAR}/bunga.png", 4.2, 3.9, 860, 64, (2.0, 1.8))
elif mana == "sanding":
    # Rangkaian lepas untuk sudut bingkai foto: daun di sekelilingnya.
    d = bahan_daun()
    r = random.Random(6)
    for i in range(34):
        a = i * 2.4 + r.uniform(-0.2, 0.2)
        q = 0.5 + 0.9 * (i / 34)
        if math.sin(a) > 0.75 and math.cos(a) > 0:
            continue
        objek("d", data_daun(d, 1.0, 0.25), loc=(q * math.cos(a) * 1.25, q * math.sin(a) * 0.8, -0.3 - 0.01 * i),
              rot=(r.uniform(-0.1, 0.4), r.uniform(-0.3, 0.3), a - math.pi / 2), sc=(r.uniform(0.85, 1.2),) * 3)
    for x, y, q in [(-0.55, 0.30, 0.80), (0.65, -0.20, 0.74), (-0.35, -0.80, 0.56), (0.55, 0.80, 0.46), (1.65, -0.45, 0.46), (-1.45, -0.25, 0.44)]:
        objek("b", data_bunga(), loc=(x, y, 0.5 + q * 0.4), rot=(r.uniform(-0.4, 0.15), r.uniform(-0.2, 0.3), r.uniform(0, 6)), sc=(q,) * 3)
    potret_datar(f"{KELUAR}/sanding.png", 5.2, 4.2, 700, 64, (0, 0))
elif mana == "kamboja":
    objek("b", data_bunga(), rot=(-0.25, 0.15, 0.2))
    potret_datar(f"{KELUAR}/kamboja.png", 2.3, 2.3, 260, 64)
elif mana == "lentera":
    api = bahan("api", (1, 0.56, 0.17), pancar=1.15)
    p = bpy.data.objects.new("p", None)
    s.collection.objects.link(p)
    p.rotation_euler = Matrix.Rotation(math.radians(-82), 3, "X").to_euler()
    kotak((0.035, 0.035, 2.0), emas, (0, 0, 1.0), bevel=0, induk=p)
    bubut([(0.03, 0.12), (0.12, 0.06), (0.34, -0.10), (0.44, -0.13), (0.42, -0.19), (0.25, -0.19)], ukir, (0, 0, 0), 6, induk=p)
    bubut([(0.27, -0.19), (0.33, -0.55), (0.25, -0.98)], api, (0, 0, 0), 6, induk=p)
    for i in range(6):
        a = i * math.tau / 6
        c, d = math.cos(a), math.sin(a)
        garis("rangka", [[(0.28 * c, 0.28 * d, -0.19, 1), (0.345 * c, 0.345 * d, -0.55, 1), (0.26 * c, 0.26 * d, -0.98, 1)]], 0.028, emas, induk=p)
        garis("kait", [[(0.42 * c, 0.42 * d, -0.16, 1), (0.52 * c, 0.52 * d, -0.14, 0.8), (0.55 * c, 0.55 * d, -0.06, 0.4)]], 0.03, emas, induk=p)
    bubut([(0.27, -0.98), (0.33, -1.02), (0.30, -1.08), (0.14, -1.16), (0.05, -1.2), (0.08, -1.26), (0.02, -1.32)], ukir, (0, 0, 0), 6, induk=p)
    bubut([(0.025, -1.32), (0.05, -1.4), (0.075, -1.95), (0.001, -1.95)], krem, (0, 0, 0), 10, induk=p)
    potret_datar(f"{KELUAR}/lentera.png", 1.2, 3.9, 260, 64, (0, 0.0))
