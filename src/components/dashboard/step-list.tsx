import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { type EditProgress, type EditStep, editorPath } from "@/lib/edit-steps";
import { describeStep, StepMark } from "./step-mark";

type Props = {
  invitationId: string;
  steps: EditStep[];
  progress: EditProgress;
};

/** Daftar langkah di halaman Ringkasan */
export function StepList({ invitationId, steps, progress }: Props) {
  return (
    <ol className="divide-y divide-invits-garis">
      {steps.map(({ path, label, hint }, index) => {
        const state = progress[path];
        return (
          <li key={path}>
            <Link
              href={editorPath(invitationId, path)}
              className="group flex min-h-16 items-center gap-3.5 py-3"
            >
              <StepMark number={index + 1} state={state} />
              <span className="min-w-0 grow leading-snug">
                <span className="block font-semibold group-hover:underline">
                  {label}
                </span>
                <span className="block text-sm text-invits-redup">{hint}</span>
                {state && (
                  <span
                    className={`block text-sm font-medium ${
                      state === "done"
                        ? "text-green-800"
                        : state === "todo"
                          ? "text-red-800"
                          : "text-invits-redup"
                    }`}
                  >
                    {describeStep(state)}
                  </span>
                )}
              </span>
              <ChevronRight
                aria-hidden
                className="size-5 shrink-0 text-invits-redup"
              />
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
