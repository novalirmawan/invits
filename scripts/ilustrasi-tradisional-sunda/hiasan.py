"""Memisahkan hiasan dan sampul dari gambar asli pemilik (folder asli/).

    python hiasan.py ../../public/tema/tradisional-sunda [folder gambar perjalanan]
"""
import sys
from pathlib import Path

import cv2
import numpy as np

SINI = Path(__file__).parent
TUJUAN = Path(sys.argv[1])


def baca(nama):
    return cv2.imread(str(SINI / "asli" / f"{nama}.webp")).astype(np.float32)


def simpan(nama, gambar, lebar, mutu=86):
    """Mengecilkan dengan alpha dikalikan dulu, supaya tepinya tidak kusam."""
    tinggi = round(gambar.shape[0] * lebar / gambar.shape[1])
    a = gambar[..., 3:] / 255
    kecil = cv2.resize(
        np.dstack([gambar[..., :3] * a, a]), (lebar, tinggi), interpolation=cv2.INTER_AREA
    )
    warna = kecil[..., :3] / np.maximum(kecil[..., 3:], 1e-3)
    hasil = np.dstack([warna, kecil[..., 3] * 255]).clip(0, 255).round().astype(np.uint8)
    cv2.imwrite(str(TUJUAN / f"{nama}.webp"), hasil, [cv2.IMWRITE_WEBP_QUALITY, mutu])
    print(nama, hasil.shape[1], hasil.shape[0])


def tanpa_latar(img, latar, toleransi, benih):
    """Latar polos yang menyambung dari titik benih menjadi tembus pandang."""
    jarak = np.abs(img - np.float32(latar)).max(axis=2)
    beda = (jarak < toleransi).astype(np.uint8)
    _, label = cv2.connectedComponents(beda, connectivity=4)
    luar = np.isin(label, [label[y, x] for x, y in benih]) & (beda > 0)
    isi = (~luar).astype(np.uint8)
    isi = cv2.erode(isi, np.ones((3, 3), np.uint8))
    alpha = cv2.GaussianBlur(isi.astype(np.float32), (0, 0), 0.9)
    # Warna tepi diambil dari bagian dalam, supaya sisa latar tidak terlihat.
    dalam = cv2.erode(isi, np.ones((5, 5), np.uint8)).astype(np.float32)
    bobot = cv2.GaussianBlur(dalam, (0, 0), 3)[..., None]
    rata = cv2.GaussianBlur(img * dalam[..., None], (0, 0), 3) / np.maximum(bobot, 1e-4)
    campur = np.where((dalam[..., None] > 0) | (bobot < 0.02), img, rata)
    return np.dstack([campur, alpha * 255])


def hiasan():
    img = baca("hiasan")
    t, l = img.shape[:2]
    utuh = tanpa_latar(img, img[4:40, 4:40].mean(axis=(0, 1)), 14, [(5, 5), (int(608 * l / 2000), int(484 * l / 2000))])
    _, label, ukuran, _ = cv2.connectedComponentsWithStats(
        (utuh[..., 3] > 20).astype(np.uint8)
    )
    s = l / 2000

    def ambil(x, y):
        """Satu hiasan yang memuat titik (x, y), dalam ukuran 2000 piksel."""
        n = label[int(y * s), int(x * s)]
        assert n > 0, (x, y)
        kiri, atas, w, h, _ = ukuran[n]
        potong = utuh[atas - 4 : atas + h + 4, kiri - 4 : kiri + w + 4].copy()
        hanya = label[atas - 4 : atas + h + 4, kiri - 4 : kiri + w + 4] == n
        potong[..., 3] *= hanya
        return potong

    simpan("bunga", ambil(370, 300), 560)
    simpan("kamboja", ambil(916, 260), 120)
    simpan("awan", ambil(1520, 240), 420)
    simpan("lentera", ambil(608, 740), 240)
    simpan("ranting", ambil(1400, 640), 480)

    # Ukiran bawah diulang ke samping: satu bagian dan cerminannya, dipotong di
    # lembah dan di puncak supaya sambungannya tidak terlihat.
    ukir = ambil(1000, 1190)
    kiri0 = ukuran[label[int(1190 * s), int(1000 * s)]][0] - 4
    bagian = ukir[:, int(476 * s) - kiri0 : int(990 * s) - kiri0]
    simpan("ukir-bawah", np.hstack([bagian, bagian[:, ::-1]]), 900)


def ukiran():
    img = baca("ukiran")
    l = img.shape[1]
    s = l / 1126
    utuh = tanpa_latar(img, (254, 254, 254), 14, [(l // 2, int(1000 * s))])
    tengah = l // 2

    # Satu gambar utuh, dan sisi kanannya cermin sisi kiri supaya simetris.
    def simetris(potongan):
        kiri = potongan[:, :tengah]
        return np.hstack([kiri, kiri[:, ::-1]])

    simpan("gapura", simetris(utuh[: int(470 * s)]), 1200)
    simpan("pojok", simetris(utuh[int(1690 * s) :]), 1200)


def sampul():
    img = baca("sampul")
    t, l = img.shape[:2]
    s = l / 2000
    langit = np.median(img[: t // 5].reshape(-1, 3), axis=0)
    utuh = tanpa_latar(img, langit, 7, [(5, 5)])
    # Celah daun yang tertutup juga dibuat tembus pandang.
    pucat = np.abs(img - langit).max(axis=2) < 7
    pucat[int(1000 * s) :] = False
    utuh[..., 3] = np.minimum(
        utuh[..., 3], 255 * (1 - cv2.GaussianBlur(pucat.astype(np.float32), (0, 0), 0.8))
    )
    print("warna langit (RGB)", langit[::-1])
    simpan("sampul-lebar", utuh[int(285 * s) :], 1800, 74)
    simpan("sampul-sempit", utuh[int(285 * s) :, int(560 * s) :], 900, 66)


def pembuka(folder):
    """Gambar diam di awal dan akhir perjalanan."""
    for nama, kiri, lebar_potong, ukuran in (
        ("tegak", 25.5 / 1251, 1200 / 1251, (1080, 1800)),
        ("lebar", 99 / 2000, 1802 / 2000, (1920, 1200)),
    ):
        img = baca(nama)
        l = img.shape[1]
        a, b = round(kiri * l), round((kiri + lebar_potong) * l)
        akhir = cv2.resize(img[:, a:b], ukuran, interpolation=cv2.INTER_AREA)
        awal = cv2.imread(f"{folder}/{nama}-001.png")
        for judul, isi, mutu in (("akhir", akhir, 68), ("awal", awal, 64)):
            cv2.imwrite(
                str(TUJUAN / f"{judul}-{nama}.webp"),
                isi.clip(0, 255).astype(np.uint8),
                [cv2.IMWRITE_WEBP_QUALITY, mutu],
            )


hiasan()
ukiran()
sampul()
if len(sys.argv) > 2:
    pembuka(sys.argv[2])
