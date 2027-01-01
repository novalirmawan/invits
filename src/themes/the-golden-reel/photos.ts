import { getImageProps } from "next/image";
import type { Invitation } from "@/types/invitation";
import { ART } from "./ornaments";

const SCENES = [1, 2, 3].map((number) => `${ART}/adegan-${number}.webp`);
const MAX_FRAMES = 5;

/**
 * Foto galeri untuk bingkai film dan foto kecil di sampul. Kalau kurang dari
 * tiga, sisanya adegan bawaan tema.
 */
export function getFilmPhotos({ gallery }: Invitation): string[] {
  const own = gallery.slice(0, MAX_FRAMES).map(({ url }) =>
    url.endsWith(".svg")
      ? url
      : // Ukuran kecil sudah cukup untuk satu bingkai.
        getImageProps({ src: url, alt: "", width: 320, height: 240 }).props.src,
  );
  return own.length >= 3 ? own : [...own, ...SCENES].slice(0, 3);
}
