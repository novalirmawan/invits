import {
  type AudioFormat,
  audioContentTypes,
  detectAudioFormat,
  MAX_MUSIC_BYTES,
} from "./custom-music";

/** Kesalahan yang pesannya boleh dibaca pengguna. */
export class UploadError extends Error {}

export type UploadPermit =
  { path: string; url: string; error?: undefined } | { error: string };

/** Periksa lagu di browser, lalu kirim langsung ke Supabase. */
export async function uploadAudio(
  file: File,
  start: (format: AudioFormat) => Promise<UploadPermit>,
  onProgress: (percent: number) => void,
): Promise<string> {
  if (file.size > MAX_MUSIC_BYTES) {
    throw new UploadError("Lagu ini lebih besar dari 10 MB. Pilih file lain.");
  }
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const format = detectAudioFormat(head);
  if (!format) throw new UploadError("Pilih lagu berformat MP3 atau M4A.");
  if (!(await isPlayable(file))) {
    throw new UploadError("Lagu ini tidak bisa diputar. Pilih file lain.");
  }
  const permit = await start(format);
  if (permit.error !== undefined) throw new UploadError(permit.error);
  await send(permit.url, file, audioContentTypes[format], onProgress);
  return permit.path;
}

export function uploadErrorMessage(reason: unknown): string {
  return reason instanceof UploadError
    ? reason.message
    : "Lagu gagal diunggah. Periksa internet Anda, lalu coba lagi.";
}

/** Nama file tanpa akhiran, untuk judul lagu */
export function titleFromFile(file: File): string {
  return file.name.replace(/\.[a-z0-9]+$/i, "");
}

function isPlayable(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    const finish = (result: boolean) => {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(result);
    };
    // Sebagian HP menunda membaca lagu. Itu bukan tanda filenya rusak.
    const timer = setTimeout(() => finish(true), 5000);
    audio.onloadedmetadata = () => finish(true);
    audio.onerror = () => finish(false);
    audio.preload = "metadata";
    audio.src = url;
  });
}

/** Memakai XMLHttpRequest karena fetch tidak memberi tahu kemajuan unggahan. */
function send(
  url: string,
  file: File,
  contentType: string,
  onProgress: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", url);
    request.setRequestHeader("content-type", contentType);
    // Isi file tidak pernah berubah, jadi boleh disimpan browser setahun.
    request.setRequestHeader("cache-control", "max-age=31536000");
    request.upload.onprogress = ({ loaded, total }) =>
      onProgress(Math.round((loaded / total) * 100));
    request.onload = () =>
      request.status < 300
        ? resolve()
        : reject(new Error(`Unggahan ditolak: ${request.status}`));
    request.onerror = () => reject(new Error("Unggahan terputus"));
    // Dibuat dari Blob tanpa jenis, supaya jenis di atas yang dipakai.
    request.send(file.slice());
  });
}
