import { compressPhoto } from "@/lib/compress-photo";

// Tanpa HEIC, supaya iPhone mengubah fotonya ke JPG lebih dulu.
export const photoAccept = "image/jpeg,image/png,image/webp";

/** Kecilkan foto, lalu kirim. Kesalahan apa pun jadi pesan untuk pelanggan. */
export async function uploadCompressed<T extends { error?: string }>(
  file: File,
  send: (formData: FormData) => Promise<T>,
): Promise<T | { error: string }> {
  let photo: Blob;
  try {
    photo = await compressPhoto(file);
  } catch {
    return { error: "Foto ini tidak bisa dibaca. Pilih foto JPG, PNG, atau WebP." };
  }
  const formData = new FormData();
  formData.set("photo", photo, "foto.jpg");
  try {
    return await send(formData);
  } catch {
    return { error: "Foto gagal diunggah. Periksa internet Anda, lalu coba lagi." };
  }
}
