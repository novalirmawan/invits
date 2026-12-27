import Link from "next/link";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import {
  errorClass,
  primaryButtonClass,
  secondaryButtonClass,
  successClass,
} from "@/components/form-styles";

type Props = {
  state: SaveState;
  isPending: boolean;
  /** Ada perubahan sejak terakhir disimpan */
  isDirty: boolean;
  label: string;
  /** Langkah berikutnya, ditawarkan setelah tersimpan */
  next?: { href: string; label: string };
};

/**
 * Menempel di bawah layar sejak ada perubahan, dan tetap di sana setelah
 * disimpan supaya hasilnya terlihat.
 */
export function SaveBar({ state, isPending, isDirty, label, next }: Props) {
  const isSaved = state.isSaved && !isPending && !isDirty;
  const isFloating = isDirty || isPending || isSaved || state.error;
  return (
    <div
      className={
        isFloating
          ? "sticky bottom-3 z-10 rounded-3xl border border-invits-tepi bg-white p-3 shadow-[0_0.75rem_2rem_-0.75rem_rgb(66_42_31/0.5)]"
          : "border border-transparent py-3"
      }
    >
      <p role="alert" className={`${errorClass} mb-3`}>
        {state.error}
      </p>
      <p role="status" className={`${successClass} mb-3`}>
        {isSaved && "Perubahan tersimpan."}
      </p>
      <div
        className={`items-center gap-2.5 sm:flex sm:flex-wrap ${isSaved && next ? "grid grid-cols-2 max-sm:*:px-3 max-sm:*:text-sm" : "flex"}`}
      >
        <button
          type="submit"
          disabled={isPending}
          className={`${primaryButtonClass} w-full sm:w-auto`}
        >
          {isPending ? "Menyimpan…" : label}
        </button>
        {isDirty && (
          <span className="text-sm text-invits-redup max-sm:hidden">
            Ada perubahan yang belum disimpan
          </span>
        )}
        {isSaved && next && (
          <Link
            href={next.href}
            className={`${secondaryButtonClass} w-full sm:w-auto`}
          >
            Lanjut ke {next.label}
          </Link>
        )}
      </div>
    </div>
  );
}
