import { Check } from "lucide-react";
import type { StepState } from "@/lib/edit-steps";

type Props = {
  number: number;
  state?: StepState;
  isCurrent?: boolean;
};

/** Nomor langkah, atau tanda centang kalau sudah lengkap. */
export function StepMark({ number, state, isCurrent = false }: Props) {
  if (state === "done") {
    return (
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-green-800 text-white">
        <Check aria-hidden className="size-4.5" strokeWidth={3} />
        <span className="sr-only">Langkah {number},</span>
      </span>
    );
  }
  return (
    <span
      className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-semibold ${
        isCurrent
          ? "border-white text-white"
          : state === "optional"
            ? "border-dashed border-invits-taupe text-invits-redup"
            : "border-invits-cokelat text-invits-cokelat"
      }`}
    >
      <span className="sr-only">Langkah </span>
      {number}
    </span>
  );
}

export function describeStep(state: StepState): string {
  if (state === "done") return "Selesai";
  return state === "todo" ? "Wajib, belum lengkap" : "Boleh dilewati";
}
