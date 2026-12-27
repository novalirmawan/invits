"use client";

import { useEffect, useState } from "react";
import { CheckIcon } from "./check-icon";

type Props = { text: string; label: string; className: string };

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Cara lama, untuk browser di dalam aplikasi yang memblokir clipboard.
    const input = document.createElement("textarea");
    input.value = text;
    input.readOnly = true;
    input.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.append(input);
    input.select();
    const copied = document.execCommand("copy");
    input.remove();
    return copied;
  }
}

export function CopyButton({ text, label, className }: Props) {
  const [result, setResult] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (result === "idle") return;
    const timer = setTimeout(() => setResult("idle"), 3000);
    return () => clearTimeout(timer);
  }, [result]);

  return (
    <>
      <button
        type="button"
        onClick={async () =>
          setResult((await copy(text)) ? "copied" : "failed")
        }
        className={className}
      >
        {result === "copied" ? (
          <span className="inline-flex items-center gap-2">
            <CheckIcon className="size-5" />
            Tersalin
          </span>
        ) : (
          label
        )}
      </button>
      <span
        role="status"
        className={result === "failed" ? "mt-2 block text-sm" : "sr-only"}
      >
        {result === "copied" && "Berhasil disalin"}
        {result === "failed" &&
          "Gagal menyalin. Tekan lama teksnya untuk menyalin."}
      </span>
    </>
  );
}
