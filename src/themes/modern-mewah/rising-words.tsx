import type { CSSProperties } from "react";

/** Seluruh tulisan selesai muncul dalam waktu ini, sepanjang apa pun. */
const MAX_TOTAL_MS = 1200;
const WORD_GAP_MS = 90;

/** Tulisan yang naik per kata. Induknya perlu data-muncul="kata". */
export function RisingWords({ text }: { text: string }) {
  // Spasi dan baris baru ikut disimpan, supaya paragraf pelanggan tetap utuh.
  const parts = text.split(/(\s+)/);
  const wordCount = Math.ceil(parts.length / 2);
  const gap = Math.min(WORD_GAP_MS, MAX_TOTAL_MS / wordCount);
  return parts.map((part, index) =>
    index % 2 === 1 || part === "" ? (
      part
    ) : (
      <span key={index} className="kata inline-block">
        <span
          className="kata-isi inline-block"
          style={
            {
              "--urutan": index / 2,
              "--jarak": `${gap.toFixed(0)}ms`,
            } as CSSProperties
          }
        >
          {part}
        </span>
      </span>
    ),
  );
}
