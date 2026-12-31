import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { SaveState } from "@/app/dashboard/invitations/actions";
import {
  errorClass,
  primaryButtonClass,
  secondaryButtonClass,
  successClass,
} from "@/components/form-styles";
import type { StepFlow } from "@/lib/edit-steps";

type Props = {
  state: SaveState;
  isPending: boolean;
  /** Ada perubahan sejak terakhir disimpan */
  isDirty: boolean;
  label: string;
  /** Kosong untuk undangan baru */
  flow?: StepFlow;
};

/**
 * Menempel di bawah layar sejak ada perubahan, dan tetap di sana setelah
 * disimpan supaya hasilnya terlihat.
 */
export function SaveBar({ state, isPending, isDirty, label, flow }: Props) {
  const isSaved = state.isSaved && !isPending && !isDirty;
  const isFloating = isDirty || isPending || isSaved || state.error;
  // Setelah tersimpan, langkah berikutnya langsung terbuka.
  const isGuided = flow?.isGuided ?? false;
  const needsSave = isDirty || isPending || Boolean(state.error);

  const submitButton = (
    <button
      type="submit"
      disabled={isPending}
      className={`${primaryButtonClass} ${isGuided ? "grow max-sm:px-4 sm:grow-0" : "w-full sm:w-auto"}`}
    >
      {isPending ? "Menyimpan…" : isGuided ? "Simpan & Lanjut" : label}
    </button>
  );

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
      {flow && isGuided ? (
        <div className="flex items-center gap-2.5">
          <Link
            href={flow.previousHref}
            className={`${secondaryButtonClass} shrink-0 max-sm:px-4`}
          >
            <ArrowLeft aria-hidden className="size-4" />
            Kembali
          </Link>
          {needsSave ? submitButton : <ContinueLink flow={flow} />}
        </div>
      ) : (
        <div
          className={`items-center gap-2.5 sm:flex sm:flex-wrap ${isSaved && flow ? "grid grid-cols-2 max-sm:*:px-3 max-sm:*:text-sm" : "flex"}`}
        >
          {submitButton}
          {isDirty && (
            <span className="text-sm text-invits-redup max-sm:hidden">
              Ada perubahan yang belum disimpan
            </span>
          )}
          {isSaved && flow && (
            <Link
              href={flow.summaryHref}
              className={`${secondaryButtonClass} w-full sm:w-auto`}
            >
              Ke Ringkasan
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

function ContinueLink({ flow }: { flow: StepFlow }) {
  const isDone = flow.continueLabel === "Lanjut";
  return (
    <Link
      href={flow.next.href}
      className={`${isDone ? primaryButtonClass : secondaryButtonClass} grow gap-2 sm:grow-0`}
    >
      {flow.continueLabel}
      <span className="sr-only">, ke {flow.next.label}</span>
      <ArrowRight aria-hidden className="size-4" />
    </Link>
  );
}
