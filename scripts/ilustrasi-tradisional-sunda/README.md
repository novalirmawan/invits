# Ilustrasi tema Tradisional Sunda

Semua gambar dan video di `public/tema/tradisional-sunda/` dibuat oleh skrip ini dari model 3D, jadi milik Invits sendiri. Tidak dipakai saat situs dipasang.

Butuh Python 3.13 dengan `bpy` (Blender) 5.2 dan Pillow, serta ffmpeg. `$O` adalah folder sementara:

    for n in sudut pojok bawah bunga sanding kamboja lentera; do python ornamen.py $O $n; done
    python adegan.py $O pemandangan 1 1 100 32
    python adegan.py $O pemandangan 1 1 100 32 sempit
    for b in tegak lebar; do
      python adegan.py $O/f $b 1 96 100 12     # perjalanan, sekitar 40 menit
      python adegan.py $O $b 96 96 150 32      # gambar diam terakhir
      ffmpeg -framerate 24 -i $O/f/$b-%03d.png -c:v libx264 -preset veryslow -crf 27 \
        -pix_fmt yuv420p -movflags +faststart -an ../../public/tema/tradisional-sunda/jalan-$b.mp4
    done
    python susun.py $O ../../public/tema/tradisional-sunda semua
