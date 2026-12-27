"use client";

import { Search } from "lucide-react";
import { useFormStatus } from "react-dom";
import { LogoMark } from "@/components/brand/logo-mark";
import { primaryButtonClass } from "@/components/form-styles";

export function SearchButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={primaryButtonClass}>
      {pending ? (
        <span role="status" data-memuat>
          <LogoMark className="logo-memuat h-5 w-auto" />
          <span className="sr-only">Mencari…</span>
        </span>
      ) : (
        <>
          <Search aria-hidden className="size-5 sm:hidden" />
          <span className="sr-only sm:not-sr-only">Cari</span>
        </>
      )}
    </button>
  );
}
