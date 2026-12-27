"use client";

import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { inputClass } from "@/components/form-styles";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Pilihan yang ditawarkan. Isian lain tetap boleh diketik. */
  suggestions: string[];
  maxLength?: number;
  placeholder?: string;
  hint?: string;
  isRequired?: boolean;
};

/**
 * Kolom teks dengan dropdown saran. Tidak memakai <datalist>, karena bentuk dan
 * cara membukanya berbeda di setiap browser.
 */
export function SuggestField({
  label,
  value,
  onChange,
  suggestions,
  maxLength,
  placeholder,
  hint,
  isRequired = false,
}: Props) {
  const id = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  // Semua pilihan tampil saat dibuka, lalu disaring begitu pengguna mengetik.
  const [isFiltering, setIsFiltering] = useState(false);
  const [active, setActive] = useState(-1);

  const query = value.trim().toLowerCase();
  const options = isFiltering
    ? suggestions.filter((option) => option.toLowerCase().includes(query))
    : suggestions;
  // Kalau yang diketik sudah lengkap, daftarnya hanya menutupi isian di bawah.
  const isComplete =
    isFiltering && options.length === 1 && options[0].toLowerCase() === query;
  const isListVisible = isOpen && options.length > 0 && !isComplete;

  function open() {
    if (isOpen) return;
    setIsOpen(true);
    setIsFiltering(false);
    setActive(-1);
  }

  function pick(option: string) {
    onChange(option);
    setIsOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") setIsOpen(false);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isListVisible) return open();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next =
        (Math.max(active, step === 1 ? -1 : 0) + step) % options.length;
      setActive(next < 0 ? options.length - 1 : next);
    }
    if (event.key === "Enter" && isListVisible && options[active]) {
      // Enter memilih saran, bukan menyimpan formulir.
      event.preventDefault();
      pick(options[active]);
    }
  }

  // Papan ketik HP muncul setelah daftar terbuka dan bisa menutupinya.
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!isListVisible || !viewport) return;
    function reveal() {
      const list = listRef.current?.getBoundingClientRect();
      if (!list || !viewport) return;
      const hidden = list.bottom + 12 - (viewport.offsetTop + viewport.height);
      // Kolom dan judulnya (sekitar 90px) harus tetap terlihat.
      const room = list.top - 90 - viewport.offsetTop;
      if (hidden > 0 && room > 0) {
        window.scrollBy({ top: Math.min(hidden, room) });
      }
    }
    reveal();
    viewport.addEventListener("resize", reveal);
    return () => viewport.removeEventListener("resize", reveal);
  }, [isListVisible]);

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {/* Di atas kolom, supaya tidak tertutup daftar yang terbuka. */}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-invits-redup">
          {hint}
        </p>
      )}
      <div className="relative">
        <input
          id={id}
          role="combobox"
          aria-expanded={isListVisible}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={
            isListVisible && active >= 0 ? `${id}-${active}` : undefined
          }
          autoComplete="off"
          aria-describedby={hint && `${id}-hint`}
          value={value}
          required={isRequired}
          maxLength={maxLength}
          placeholder={placeholder}
          onFocus={open}
          onClick={open}
          onBlur={() => setIsOpen(false)}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            onChange(event.target.value);
            setIsOpen(true);
            setIsFiltering(true);
            setActive(-1);
          }}
          className={`${inputClass} pr-11`}
        />
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-invits-redup"
        >
          <path
            d="M6 9L12 15L18 9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          hidden={!isListVisible}
          // Kolom tetap aktif saat daftar ditekan atau digulir.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-60 overflow-y-auto overscroll-contain rounded-xl border border-invits-tepi bg-white py-1 shadow-lg"
        >
          {options.map((option, index) => (
            <li
              key={option}
              id={`${id}-${index}`}
              role="option"
              aria-selected={option === value}
              onClick={() => pick(option)}
              className={`flex min-h-11 cursor-pointer items-center px-3.5 hover:bg-invits-krem aria-selected:font-semibold ${
                index === active ? "bg-invits-krem" : ""
              }`}
            >
              {option}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
