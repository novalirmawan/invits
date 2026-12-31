import { Download } from "lucide-react";
import { secondaryButtonClass } from "@/components/form-styles";

/**
 * Tanpa atribut `download`, supaya halaman masuk tetap terbuka kalau sesinya
 * sudah habis. Servernya yang meminta browser menyimpan filenya.
 */
export function ExcelLink({
  href,
  label = "Unduh Data Excel",
}: {
  href: string;
  label?: string;
}) {
  return (
    <a href={href} className={secondaryButtonClass}>
      <Download aria-hidden className="size-5" />
      {label}
    </a>
  );
}
