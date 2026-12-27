/** Centang yang digambar perlahan saat muncul. */
export function CheckIcon({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`animasi-centang ${className}`}
    >
      <path pathLength={1} d="M5 12.5L10 17.5L19.5 7" />
    </svg>
  );
}
