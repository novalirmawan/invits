import { compressPhoto } from "@/lib/compress-photo";

// Tanpa HEIC, supaya iPhone mengubah fotonya ke JPG lebih dulu.
export const photoAccept = "image/jpeg,image/png,image/webp";

type Prepared = { photo: Blob; error?: undefined } | { error: string };

/** Kecilkan foto di HP sebelum diunggah. */
export async function preparePhoto(file: File): Promise<Prepared> {
  try {
    return { photo: await compressPhoto(file) };
  } catch {
    return {
      error: "Foto ini tidak bisa dibaca. Pilih foto JPG, PNG, atau WebP.",
    };
  }
}

/** Kirim foto yang sudah dikecilkan. Gagal terkirim jadi pesan. */
export async function sendPhoto<T extends { error?: string }>(
  photo: Blob,
  send: (formData: FormData) => Promise<T>,
): Promise<T | { error: string }> {
  const formData = new FormData();
  formData.set("photo", photo, "foto.jpg");
  try {
    return await send(formData);
  } catch {
    return {
      error: "Foto gagal diunggah. Periksa internet Anda, lalu coba lagi.",
    };
  }
}

export async function uploadCompressed<T extends { error?: string }>(
  file: File,
  send: (formData: FormData) => Promise<T>,
): Promise<T | { error: string }> {
  const prepared = await preparePhoto(file);
  return prepared.error !== undefined
    ? prepared
    : sendPhoto(prepared.photo, send);
}
