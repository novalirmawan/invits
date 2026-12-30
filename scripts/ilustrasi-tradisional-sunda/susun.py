"""Kecilkan hasil render menjadi WebP. python susun.py <folder render> <folder tujuan>"""
import sys

from PIL import Image, ImageOps

asal, tujuan = sys.argv[1], sys.argv[2]


def simpan(nama, lebar, keluar=None, mutu=80):
    i = Image.open(f"{asal}/{nama}.png").convert("RGBA")
    if nama == "bunga":
        # Kuncup teratas mengambang terlalu jauh dari rangkaiannya.
        i.paste((0, 0, 0, 0), (0, 0, 300, 88))
    i = i.resize((lebar, round(i.height * lebar / i.width)), Image.LANCZOS)
    i.save(f"{tujuan}/{keluar or nama}.webp", quality=mutu, method=6, alpha_quality=85)


simpan("sudut", 640, "gapura")
simpan("pojok", 640)
simpan("bunga", 560)
simpan("sanding", 560)
simpan("kamboja", 120)
simpan("lentera", 200)
simpan("sampul-lebar", 1800, mutu=76)
simpan("sampul-sempit", 900, mutu=76)

# Dua keping bercermin, supaya gelombangnya bersambung saat diulang.
i = Image.open(f"{asal}/bawah.png").convert("RGBA")
c = Image.new("RGBA", (i.width * 2, i.height))
c.paste(ImageOps.mirror(i), (0, 0))
c.paste(i, (i.width, 0))
c = c.resize((1100, round(c.height * 1100 / c.width)), Image.LANCZOS)
c.save(f"{tujuan}/ukir-bawah.webp", quality=80, method=6)

if len(sys.argv) > 3:
    for bentuk in ("tegak", "lebar"):
        Image.open(f"{asal}/f/{bentuk}-001.png").convert("RGB").save(f"{tujuan}/awal-{bentuk}.webp", quality=60, method=6)
        Image.open(f"{asal}/{bentuk}-akhir.png").convert("RGB").save(f"{tujuan}/akhir-{bentuk}.webp", quality=74, method=6)
