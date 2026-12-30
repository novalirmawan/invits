"""Perjalanan menembus gapura menuju rumah, dari gambar asli pemilik.

Gambar rumah dipasang pada ruang 3D sederhana: lantai dan pagar sebagai bidang
yang memanjang ke depan, tiang pagar, rumah, dan gapura sebagai papan tegak,
lalu langit dan gunung di kejauhan. Kamera maju sampai tepat di titik pandang
gambarnya, jadi gambar terakhir sama persis dengan aslinya.

    python perjalanan.py <folder sementara> <tegak|lebar> [nomor gambar ...]
"""
import sys
from functools import partial
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np

SINI = Path(__file__).parent
JUMLAH = 96  # 4 detik, 24 gambar per detik
RAPAT = 1.5  # digambar lebih besar dulu supaya tepinya halus
SUB = (-0.3, 0, 0.3)  # kabur gerak

# Ukuran dalam piksel gambar selebar L. Tinggi mata kamera = 1 satuan.
BENTUK = {
    "tegak": dict(
        L=1251, keluar=(720, 1200), potong=(25.5, 0, 1200), cx=626, yh=985, f=1251,
        w=0.811, periode=2.04, dekat=1.64, rumah=9.8, mundur=5.2,
        rumah_poli=[(626, 325), (612, 400), (560, 475), (480, 560), (400, 615), (300, 660),
                    (170, 690), (62, 688), (66, 712), (195, 815), (195, 985), (180, 995),
                    (180, 1022), (194, 1064), (290, 1084),
                    (366, 1086), (515, 1113)],
        pagar=[(-9, 1207), (163, 1156), (275, 1134), (407, 1091), (425, 1084), (470, 1067),
               (443, 1056), (443, 1046), (465, 1035), (487, 1046), (487, 1060), (505, 1053),
               (490, 1040), (490, 1032), (502, 1027), (517, 1034), (517, 1160), (-9, 1800)],
        tiang=[(2.79, [(149, 1093), (219, 1064), (288, 1088), (288, 1115), (274, 1122),
                       (274, 1412), (288, 1420), (288, 1457), (262, 1488), (226, 1480),
                       (226, 1445), (213, 1440), (213, 1190), (163, 1160), (163, 1122),
                       (149, 1118)]),
               (4.81, [(366, 1056), (398, 1042), (434, 1057), (434, 1071), (426, 1074),
                       (426, 1235), (434, 1240), (434, 1262), (417, 1270), (404, 1268),
                       (404, 1245), (401, 1130), (407, 1092), (373, 1095), (373, 1074),
                       (366, 1070)])],
        lereng=(262, 652), cermin=(183, 138, 800, 985, 1060),
        tirai=(448, 552, 772, 994), lampu=[(383, 815), (869, 815), (626, 780), (626, 880)],
        gapura=[(2.2, 1.15, 1.66), (5.0, 1.22, 2.35)],
    ),
    "lebar": dict(
        L=2000, keluar=(1280, 800), potong=(99, 0, 1802), cx=1000, yh=630, f=1000,
        w=1.218, periode=2.86, dekat=2.03, rumah=13, mundur=6.4,
        rumah_poli=[(1000, 20), (988, 75), (940, 150), (860, 230), (780, 275), (690, 300),
                    (570, 322), (482, 316), (490, 345), (603, 430), (603, 585), (592, 592),
                    (592, 610), (607, 672), (905, 708)],
        pagar=[(-9, 787), (460, 702), (578, 692), (772, 662), (792, 656), (850, 647),
               (828, 638), (828, 628), (848, 622), (866, 628), (866, 640), (890, 640),
               (884, 632), (884, 618), (900, 612), (906, 722), (380, 1140), (-9, 1140)],
        tiang=[(2.72, [(442, 640), (518, 623), (592, 640), (592, 665), (578, 672), (578, 942),
                       (586, 947), (586, 990), (552, 1018), (516, 1015), (516, 965), (508, 960),
                       (508, 745), (526, 740), (526, 708), (460, 700), (460, 672), (442, 668)]),
               (5.54, [(738, 630), (768, 624), (797, 632), (797, 642), (792, 648), (792, 785),
                       (794, 790), (794, 808), (780, 821), (766, 820), (766, 800), (764, 690),
                       (772, 662), (745, 655), (745, 645), (738, 642)])],
        cermin=(588, 425, 425, 612, 692),
        tirai=(840, 934, 390, 592), lampu=[(782, 437), (1222, 437), (1000, 403), (1000, 500)],
        gapura=[(2.0, 1.9, 1.3), (5.2, 2.2, 2.75)],
    ),
}


def halus(x, a=0.0, b=1.0):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


class Tekstur:
    """Gambar berikut versi kecilnya, supaya papan di kejauhan tidak berkedip."""

    def __init__(self, img, k):
        self.k = k
        self.tingkat = [img.astype(np.float32)]
        for _ in range(3):
            self.tingkat.append(cv2.pyrDown(self.tingkat[-1]))

    def ambil(self, x, y, rasio, tepi=cv2.BORDER_REFLECT_101):
        """rasio: berapa piksel gambar untuk satu piksel hasil."""
        lod = np.clip(np.log2(np.maximum(rasio * self.k, 1e-3)), 0, 3)
        lod = np.broadcast_to(np.float32(lod), x.shape)
        hasil = 0
        for i, img in enumerate(self.tingkat):
            bobot = np.clip(1 - np.abs(lod - i), 0, 1)
            if bobot.max() == 0:
                continue
            s = self.k / 2**i
            isi = cv2.remap(
                img, np.float32(x * s), np.float32(y * s), cv2.INTER_LINEAR,
                borderMode=tepi, borderValue=(0, 0, 0, 0),
            )
            hasil = hasil + isi * bobot[..., None]
        return hasil


def isi_poli(poli, ukuran, k, kabur=0.8):
    m = np.zeros(ukuran, np.uint8)
    cv2.fillPoly(m, [np.int32(np.float32(poli) * k * 16)], 255, cv2.LINE_AA, 4)
    return cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), kabur)


def cermin(poli, cx):
    return [(2 * cx - x, y) for x, y in poli]


def masker_rumah(img, b):
    """Siluet rumah: garis kasar dirapikan otomatis, lalu disamakan kiri-kanan."""
    s = 1000 / img.shape[1]
    kecil = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    f = 1000 / b["L"]
    p = [(x * f, y * f) for x, y in b["rumah_poli"] + cermin(b["rumah_poli"], b["cx"])[::-1]]
    m = np.zeros(kecil.shape[:2], np.uint8)
    cv2.fillPoly(m, [np.int32(p)], 1)
    kotak = lambda n: np.ones((n, n), np.uint8)
    g = np.full(m.shape, cv2.GC_BGD, np.uint8)
    g[cv2.dilate(m, kotak(13)) > 0] = cv2.GC_PR_BGD
    g[cv2.erode(m, kotak(9)) > 0] = cv2.GC_PR_FGD
    g[cv2.erode(m, kotak(45)) > 0] = cv2.GC_FGD
    cv2.grabCut(kecil, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
    a = np.isin(g, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.float32)
    # Tepi genting yang terang sering terlewat, jadi ditambah dari warnanya.
    biru, _, merah = cv2.split(kecil.astype(np.float32))
    kayu = (cv2.cvtColor(kecil, cv2.COLOR_BGR2GRAY) < 175) & (merah > biru + 12)
    kayu = kayu & (cv2.dilate(m, kotak(17)) > 0)
    a = np.maximum(a, cv2.morphologyEx(kayu.astype(np.uint8), cv2.MORPH_OPEN, kotak(2)))
    a = cv2.morphologyEx(a, cv2.MORPH_CLOSE, kotak(7))
    # Bagian bawah rumah memakai garis kasarnya, termasuk rumput di antara tiang.
    bawah = int(b["rumah_poli"][10][1] * f)
    a[bawah:] = m[bawah:]
    x = np.float32(2 * b["cx"] * f - np.arange(1000))[None].repeat(a.shape[0], 0)
    y = np.float32(np.arange(a.shape[0]))[:, None].repeat(1000, 1)
    a = np.maximum(a, cv2.remap(a, x, y, cv2.INTER_LINEAR))
    a = cv2.resize(a, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_CUBIC)
    return np.clip((cv2.GaussianBlur(a, (0, 0), 1.6) - 0.45) / 0.4, 0, 1)


def latar_kosong(img, b, rumah):
    """Langit, gunung, dan sawah tanpa rumah dan jembatan."""
    k = img.shape[1] / b["L"]
    tutup = rumah.copy()
    for sisi in (b["pagar"], cermin(b["pagar"], b["cx"])):
        tutup = np.maximum(tutup, isi_poli(sisi, tutup.shape, k))
    for _, p in b["tiang"]:
        for q in (p, cermin(p, b["cx"])):
            tutup = np.maximum(tutup, isi_poli(q, tutup.shape, k))
    r = int(14 * k)
    tutup = cv2.dilate((tutup > 0.02).astype(np.uint8), np.ones((r, r), np.uint8))

    # Langit dan kabut gunung diteruskan halus dari sekelilingnya.
    s = 300 / img.shape[1]
    kecil = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    lubang = (cv2.resize(tutup.astype(np.float32), kecil.shape[1::-1], interpolation=cv2.INTER_AREA) > 0)
    isi = cv2.inpaint(kecil.astype(np.uint8), lubang.astype(np.uint8), 4, cv2.INPAINT_TELEA)
    isi = cv2.GaussianBlur(isi.astype(np.float32), (0, 0), 2.5)
    isi = cv2.resize(isi, img.shape[1::-1], interpolation=cv2.INTER_CUBIC)

    y, x = np.mgrid[: img.shape[0], : img.shape[1]].astype(np.float32) / np.float32(k)
    if "lereng" in b:
        # Lereng gunung diteruskan landai sampai ke belakang rumah.
        x0, y0 = b["lereng"]
        kabut = np.concatenate([img[:, : int(50 * k)], img[:, -int(50 * k) :]], 1).mean(1)
        kabut = cv2.GaussianBlur(kabut[:, None], (1, 0), 8 * k, sigmaY=8 * k)
        jauh = np.maximum(b["cx"] - x0 - np.abs(x - b["cx"]), 0)
        c = halus(y - y0 - jauh * 0.16, -3, 10)[..., None]
        isi = isi * (1 - c) + (kabut * 0.8 + isi.mean() * 0.05 + 38) * c

    # Pohon dan sawah di samping rumah dicerminkan ke belakang rumah.
    sumbu, sumbu_sawah, mulai, atas, bawah = b["cermin"]
    sumbu = np.where(y > atas, sumbu_sawah, sumbu)
    xs = np.where(x < b["cx"], x, 2 * b["cx"] - x)
    xs = np.abs(xs % (2 * sumbu) - sumbu)
    xs = sumbu - np.abs(xs)
    xs = np.where(x < b["cx"], xs, 2 * b["cx"] - xs)
    tebal = bawah - atas
    ys = np.where(y > bawah, bawah - tebal + np.abs((y - bawah) % (2 * tebal) - tebal), y)
    samping = cv2.remap(img, np.float32(xs * k), np.float32(ys * k), cv2.INTER_LINEAR,
                        borderMode=cv2.BORDER_REFLECT_101)
    c = halus(y, mulai, mulai + 0.03 * b["L"])[..., None]
    isi = isi * (1 - c) + samping * c
    t = cv2.GaussianBlur(tutup.astype(np.float32), (0, 0), r * 0.4)
    t = np.maximum(np.clip(t * 2 - 0.6, 0, 1), cv2.erode(tutup, np.ones((r, r), np.uint8)))[..., None]
    return img * (1 - t) + isi * t


class Adegan:
    def __init__(self, bentuk):
        b = self.b = BENTUK[bentuk]
        baca = lambda n: cv2.imread(str(SINI / "asli" / f"{n}.webp")).astype(np.float32)
        img = baca(bentuk)
        k = self.k = img.shape[1] / b["L"]
        u = img.shape[:2]
        rumah = masker_rumah(img.astype(np.uint8), b)
        self.latar = Tekstur(latar_kosong(img, b, rumah), k)
        pra = lambda m: np.dstack([img * m[..., None], m * 255])
        self.warna = Tekstur(img, k)
        self.rumah = Tekstur(pra(rumah), k)
        pagar = np.maximum(
            isi_poli(b["pagar"], u, k), isi_poli(cermin(b["pagar"], b["cx"]), u, k)
        )
        self.pagar = Tekstur(np.dstack([img, pagar * 255]), k)
        self.tiang = [
            (z, Tekstur(pra(np.maximum(isi_poli(p, u, k), isi_poli(cermin(p, b["cx"]), u, k))), k))
            for z, p in b["tiang"]
        ]
        # Kain tirai dikenali dari warnanya yang pucat dan terang.
        x0, x1, y0, y1 = b["tirai"]
        hsv = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_BGR2HSV)
        kain = ((hsv[..., 1] < 118) & (hsv[..., 2] > 135)).astype(np.uint8)
        daerah = np.zeros(u, np.uint8)
        for a, c in ((x0, x1), (2 * b["cx"] - x1, 2 * b["cx"] - x0)):
            daerah[int(y0 * k) : int(y1 * k), int(a * k) : int(c * k)] = 1
        kain = cv2.morphologyEx(kain * daerah, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8))
        kain = cv2.morphologyEx(kain, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
        self.tirai = Tekstur(pra(cv2.GaussianBlur(kain.astype(np.float32), (0, 0), 1)), k)

        # Gapura dari bingkai ukir: bagian tengah dan luarnya tembus pandang.
        g = baca("ukiran")
        putih = (g.min(axis=2) > 236).astype(np.uint8)
        _, label = cv2.connectedComponents(putih)
        lubang = label == label[g.shape[0] // 2, g.shape[1] // 2]
        ga = 1 - cv2.dilate(lubang.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(np.float32)
        ga = cv2.GaussianBlur(ga, (0, 0), 0.9)
        ga[int(1700 * g.shape[1] / 1126) :] = 0
        self.gapura = Tekstur(np.dstack([g * ga[..., None], ga * 255]), g.shape[1] / 1126)

    def gambar(self, d, buka, ukuran, potong):
        """Satu gambar saat kamera berjarak d dari titik akhirnya."""
        b = self.b
        cx, yh, f, w, P = b["cx"], b["yh"], b["f"], b["w"], b["periode"]
        lebar, tinggi = ukuran
        ox, oy, ol = potong
        px = ol / lebar  # satuan gambar per piksel hasil
        y, x = np.mgrid[:tinggi, :lebar].astype(np.float32)
        x, y = ox + (x + 0.5) * px, oy + (y + 0.5) * px
        dx, dy = x - cx, y - yh

        # Langit dan gunung hampir diam, seperti pemandangan jauh.
        s = 1 - 0.1 * d / b["mundur"]
        hasil = self.latar.ambil(cx + dx / s, yh + dy / s, px / s)

        def papan(tekstur, z, terang=None):
            nonlocal hasil
            s = z / (z + d)
            isi = tekstur.ambil(cx + dx / s, yh + dy / s, px / s, cv2.BORDER_CONSTANT)
            a = isi[..., 3:] / 255
            warna = isi[..., :3] if terang is None else isi[..., :3] * terang[..., None]
            hasil = hasil * (1 - a) + warna

        # Rumah: lampu menyala perlahan dan tirainya tersibak.
        z = b["rumah"]
        s = z / (z + d)
        terang = np.full(x.shape, 0.86 + 0.14 * buka, np.float32)
        for lx, ly in b["lampu"]:
            jauh = np.hypot(x - cx - (lx - cx) * s, y - yh - (ly - yh) * s) / (70 * s * b["L"] / 1251)
            terang -= 0.42 * (1 - buka) * np.exp(-jauh * jauh)
        papan(self.rumah, z, terang)
        if buka < 1:
            x0, x1, _, _ = b["tirai"]
            regang = 1 + ((cx - x0) / (x1 - x0) * 1.02 - 1) * (1 - buka)
            xs = cx + dx / s
            kiri = x0 + (xs - x0) / regang
            kanan = 2 * cx - x0 + (xs - 2 * cx + x0) / regang
            isi = self.tirai.ambil(
                np.where(dx < 0, np.minimum(kiri, cx - 1), np.maximum(kanan, cx + 1)),
                yh + dy / s, px / s, cv2.BORDER_CONSTANT,
            )
            hasil = hasil * (1 - isi[..., 3:] / 255) + isi[..., :3] * (0.9 + 0.1 * buka)

        # Lantai dan pagar: tiap piksel dicari titiknya di ruang 3D.
        zl = f / np.maximum(dy, 1e-3)
        zp = f * w / np.maximum(np.abs(dx), 1e-3)
        di_pagar = zp < zl
        jarak = np.where(di_pagar, zp, zl)  # jarak dari kamera
        Z = jarak - d
        X = np.where(di_pagar, np.sign(dx) * w, dx * jarak / f)
        Y = np.where(di_pagar, dy * jarak / f, 1.0)
        ada = (Z < b["rumah"]) & (Y > 0)

        def warnai(Zs):
            Zs = np.maximum(Zs, 0.05)
            sx, sy = cx + f * X / Zs, yh + f * Y / Zs
            isi = self.pagar.ambil(sx, sy, px * jarak / Zs)
            return isi, sx, sy

        ulang = np.maximum(np.ceil((b["dekat"] - Z) / P), 0)
        isi, _, _ = warnai(Z + ulang * P)
        # Ukiran di antara dua potongan jembatan dibaurkan tipis.
        dekat_akhir = 1 - halus(d, 0.05, 0.7)
        if dekat_akhir > 0:
            asli, sx, sy = warnai(Z)
            muat = (sx > 0) & (sx < b["L"]) & (sy < self.warna.tingkat[0].shape[0] / self.k - 1)
            c = (dekat_akhir * muat)[..., None]
            isi = isi * (1 - c) + asli * c
        a = np.where(di_pagar, isi[..., 3] / 255, 1.0) * ada
        hasil = hasil * (1 - a[..., None]) + isi[..., :3] * a[..., None]

        # Tiang pagar dan gapura, dari yang terjauh.
        depan = []
        for z, t in self.tiang:
            depan.append((z, "tiang", (z, t)))
        z0, t0 = self.tiang[0]
        for n in range(1, 5):
            depan.append((z0 - n * P, "tiang", (z0, t0)))
        for z, setengah, atas in b["gapura"]:
            depan.append((z - b["mundur"], "gapura", (setengah, atas)))
        for z, jenis, isian in sorted(depan, key=lambda v: -v[0]):
            j = z + d
            if j < 0.12:
                continue
            pudar = float(halus(j, 0.12, 0.3))
            if jenis == "tiang":
                za, t = isian
                s = za / j
                isi = t.ambil(cx + dx / s, yh + dy / s, px / s, cv2.BORDER_CONSTANT)
            else:
                setengah, atas = isian
                m = 563 / setengah  # piksel ukiran per satuan
                gx, gy = 563 + dx * j / f * m, (atas + dy * j / f) * m
                isi = self.gapura.ambil(gx, gy, px * j / f * m, cv2.BORDER_CONSTANT)
                isi = isi * (dy * j / f < 1.0)[..., None]
            hasil = hasil * (1 - isi[..., 3:] / 255 * pudar) + isi[..., :3] * pudar
        return hasil


_adegan = None


def _siap(bentuk):
    global _adegan
    cv2.setNumThreads(1)
    _adegan = Adegan(bentuk)


def posisi(t):
    """Berangkat pelan, lalu melambat halus sampai berhenti."""
    t = np.clip(t, 0, 1)
    return 0.45 * t * t * (3 - 2 * t) + 0.55 * (1 - (1 - t) ** 2.4)


def satu(n, bentuk, folder):
    b = BENTUK[bentuk]
    ukuran = tuple(int(v * RAPAT) for v in b["keluar"])
    jumlah = 0
    for sub in SUB:
        t = np.clip((n - 1 + sub) / (JUMLAH - 1), 0, 1)
        d = b["mundur"] * (1 - posisi(t))
        jumlah = jumlah + _adegan.gambar(float(d), float(halus(t, 0.42, 0.86)), ukuran, b["potong"])
    kecil = cv2.resize(jumlah / len(SUB), b["keluar"], interpolation=cv2.INTER_AREA)
    cv2.imwrite(f"{folder}/{bentuk}-{n:03d}.png", kecil.clip(0, 255).round().astype(np.uint8))


if __name__ == "__main__":
    folder, bentuk = sys.argv[1:3]
    nomor = [int(v) for v in sys.argv[3:]] or range(1, JUMLAH + 1)
    with Pool(4, _siap, (bentuk,)) as p:
        p.map(partial(satu, bentuk=bentuk, folder=folder), nomor, 1)
