/** Tanda kecil di bagian pembuka supaya tamu tahu halaman bisa digulir. */
export function ScrollHint({ className }: { className: string }) {
  return (
    <p className={`flex flex-col items-center gap-1 text-sm ${className}`}>
      Gulir ke bawah
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="tanda-gulir size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 9L12 16L19 9" />
      </svg>
    </p>
  );
}
