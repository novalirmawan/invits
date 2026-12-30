"""Semak dan dahan rimbun, disusun dari ranting dan kamboja di hiasan.webp."""
import cv2
import numpy as np


def _potong(img, x, y):
    """Hiasan yang memuat titik (x, y) pada lebar 2000, warnanya dikali alpha."""
    s = img.shape[1] / 2000
    latar = img[4:40, 4:40].mean(axis=(0, 1))
    beda = np.abs(img - latar).max(axis=2)
    _, label, ukuran, _ = cv2.connectedComponentsWithStats((beda > 16).astype(np.uint8))
    n = label[int(y * s), int(x * s)]
    k, a, w, h, _ = ukuran[n]
    m = (label[a : a + h, k : k + w] == n).astype(np.uint8)
    m = cv2.morphologyEx(np.pad(m, 6), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    m = cv2.GaussianBlur(cv2.erode(m, np.ones((5, 5), np.uint8)).astype(np.float32), (0, 0), 1)
    isi = np.pad(img[a : a + h, k : k + w], ((6, 6), (6, 6), (0, 0)), mode="edge")
    return np.dstack([isi * m[..., None], m * 255]).astype(np.float32)


def _tempel(kanvas, cap, x, y, ukuran, sudut, balik, terang, rona):
    """Menaruh satu ranting: pangkalnya di (x, y), ujungnya ke arah sudut."""
    h, w = cap.shape[:2]
    s = ukuran / w
    c, d = np.cos(sudut) * s, np.sin(sudut) * s
    ly = -1 if balik else 1
    # Pangkal ranting ada di kanan atas, ujungnya ke kiri.
    px, py = w * 0.98, h * 0.12
    m = np.float32([[-c, -d * ly, 0], [-d, c * ly, 0]])
    m[:, 2] = np.float32([x, y]) - m[:, :2] @ np.float32([px, py])
    isi = cv2.warpAffine(cap, m, kanvas.shape[1::-1], flags=cv2.INTER_AREA)
    isi[..., :3] *= np.float32(rona) * terang
    a = isi[..., 3:] / 255
    kanvas *= 1 - a
    kanvas += isi


def _rimbun(rng, ranting, bunga, ukuran, titik, jumlah, panjang, kembang):
    kanvas = np.zeros((ukuran[1], ukuran[0], 4), np.float32)
    for i in range(jumlah):
        t = i / jumlah  # dari yang paling belakang
        x, y, arah = titik(rng, t)
        cahaya = 0.45 + 0.6 * t**0.7
        cahaya *= 1.06 - 0.3 * y / ukuran[1]
        rona = (0.8 + 0.2 * t, 0.96, 0.78 + 0.22 * t)
        _tempel(kanvas, ranting, x, y, panjang * rng.uniform(0.75, 1.2),
                arah + rng.normal(0, 0.35), rng.random() < 0.5, cahaya, rona)
    for x, y, besar in kembang:
        _tempel(kanvas, bunga, x + besar / 2, y - besar * 0.35, besar, rng.uniform(-0.4, 0.4),
                False, 0.98, (1, 1, 1))
    return kanvas


def buat(img):
    """Mengembalikan {nama: (gambar, piksel per satuan)}."""
    rng = np.random.default_rng(11)
    kecil = cv2.resize(img, (2000, round(img.shape[0] * 2000 / img.shape[1])), interpolation=cv2.INTER_AREA)
    ranting, bunga = _potong(kecil, 1400, 640), _potong(kecil, 370, 300)

    def semak(rng, t):
        # Kubah: pangkal ranting di dalam, ujungnya keluar.
        a = rng.uniform(np.pi * 1.0, np.pi * 2.0)
        r = rng.uniform(0.1, 1) ** 0.6 * (1 - 0.35 * t)
        if rng.random() < 0.3:  # kaki semak
            return rng.uniform(250, 950), rng.uniform(800, 980), rng.uniform(np.pi, 2 * np.pi)
        x, y = 600 + np.cos(a) * r * 340, 760 + np.sin(a) * r * 400 + 120 * t
        return x, y, np.arctan2(np.sin(a) * 0.8 - 0.25, np.cos(a))

    def dahan(rng, t):
        # Dinding daun di kanan. Bagian atasnya menjulur ke kiri di atas jalan.
        y = rng.uniform(40, 1560)
        juluran = 520 * np.exp(-(((y - 330) / 300) ** 2))
        tepi = 900 - juluran + 60 * np.sin(y / 90)
        x = tepi + rng.uniform(0, 1) ** 1.4 * (1300 - tepi)
        turun = 0.35 if y < 700 else -0.25
        return x, y, np.pi - turun + rng.normal(0, 0.3)

    return {
        "semak": (_rimbun(rng, ranting, bunga, (1200, 1000), semak, 130, 330,
                          [(430, 520, 230), (760, 440, 200), (610, 690, 240), (880, 690, 190), (330, 760, 190)]), 560),
        "dahan": (_rimbun(rng, ranting, bunga, (1300, 1600), dahan, 230, 330,
                          [(760, 560, 190), (980, 880, 210), (900, 1180, 200), (620, 380, 170)]), 460),
    }


if __name__ == "__main__":
    import sys
    from pathlib import Path

    img = cv2.imread(str(Path(__file__).parent / "asli" / "hiasan.webp")).astype(np.float32)
    for nama, (g, _) in buat(img).items():
        cv2.imwrite(f"{sys.argv[1]}/{nama}.png", (g[..., :3] + (255 - g[..., 3:])).clip(0, 255).astype(np.uint8))
