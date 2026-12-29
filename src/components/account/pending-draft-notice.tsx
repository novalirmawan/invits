import Link from "next/link";
import { noticeClass, textLinkClass } from "@/components/form-styles";
import { getPendingDraft } from "@/lib/pending-draft";

/** Mengingatkan bahwa isian "Undangan baru" menunggu disimpan. */
export async function PendingDraftNotice() {
  const draft = await getPendingDraft();
  if (!draft) return null;
  return (
    <div role="status" className={`${noticeClass} mt-5 pb-2`}>
      <p className="break-words">
        Satu langkah lagi untuk menyimpan undangan{" "}
        <strong>{draft.values.title}</strong>. Setelah Anda masuk, isiannya
        otomatis menjadi draf.
      </p>
      <Link href="/undangan/baru" className={textLinkClass}>
        Ubah isian
      </Link>
    </div>
  );
}
