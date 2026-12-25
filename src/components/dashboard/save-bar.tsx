import Link from "next/link";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import { primaryButtonClass, textLinkClass } from "@/components/form-styles";

type Props = {
  state: SaveState;
  isPending: boolean;
  /** Ada perubahan sejak terakhir disimpan */
  isDirty: boolean;
  label: string;
  /** Langkah berikutnya, ditawarkan setelah tersimpan */
  next?: { href: string; label: string };
};

export function SaveBar({ state, isPending, isDirty, label, next }: Props) {
  const isSaved = state.isSaved && !isPending && !isDirty;
  return (
    <div>
      <p role="alert" className="mb-3 text-red-800 empty:hidden">
        {state.error}
      </p>
      <button
        type="submit"
        disabled={isPending}
        className={`${primaryButtonClass} w-full sm:w-auto`}
      >
        {isPending ? "Menyimpan…" : label}
      </button>
      <p role="status" className="mt-3 empty:hidden">
        {isSaved && "Perubahan tersimpan."}
      </p>
      {isSaved && next && (
        <Link href={next.href} className={textLinkClass}>
          Lanjut ke {next.label}
        </Link>
      )}
    </div>
  );
}
