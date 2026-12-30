# Ilustrasi tema Tradisional Sunda

Gambar di `public/tema/tradisional-sunda/` berasal dari lima gambar milik pemilik Invits (folder `asli/`, dikirim 30 Desember 2026). Skrip ini hanya memisahkan hiasannya dan membuat animasi perjalanannya. Tidak dipakai saat situs dipasang.

Butuh Python dengan `opencv-python-headless`, serta ffmpeg. `$O` adalah folder sementara:

    for b in tegak lebar; do
      python perjalanan.py $O $b
      python perjalanan.py $O $b akhir
      ffmpeg -framerate 24 -i $O/$b-%03d.png -c:v libx264 -preset veryslow -crf 28 \
        -pix_fmt yuv420p -movflags +faststart -an ../../public/tema/tradisional-sunda/jalan-$b.mp4
    done
    python hiasan.py ../../public/tema/tradisional-sunda $O

`adegan.py`, `alat.py`, `ornamen.py`, `susun.py`, dan `tanaman.py` adalah pembuat ilustrasi 3D versi pertama yang sudah tidak dipakai.
