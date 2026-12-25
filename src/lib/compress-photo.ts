import { MAX_PHOTO_BYTES } from "./photos";

const MAX_SIDE = 1600;
// Biasanya kualitas pertama sudah di bawah batas ini.
const TARGET_BYTES = 700 * 1024;
const QUALITIES = [0.82, 0.7, 0.55];

/**
 * Kecilkan foto di HP sebelum diunggah. Hasilnya selalu JPEG, karena bisa
 * dibuat semua browser dan dibaca WhatsApp. Lokasi pengambilan foto dan data
 * tersembunyi lain ikut hilang. Melempar kesalahan kalau bukan foto.
 */
export async function compressPhoto(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const { naturalWidth, naturalHeight } = image;
    const scale = Math.min(1, MAX_SIDE / Math.max(naturalWidth, naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(naturalHeight * scale));

    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas tidak tersedia");
    // Bagian PNG yang transparan jadi putih, bukan hitam.
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    let result: Blob | null = null;
    for (const quality of QUALITIES) {
      result = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
      if (result && result.size <= TARGET_BYTES) break;
    }
    if (!result || result.size > MAX_PHOTO_BYTES) {
      throw new Error("Foto gagal dikecilkan");
    }
    return result;
  } finally {
    URL.revokeObjectURL(url);
  }
}
