/** Lambang hati Invits. Warnanya mengikuti `color`. */
export function LogoMark({ className }: { className: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 48 44"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        pathLength={100}
        d="M24 13C20 4 5 2 3 15c-1 9 8 17 21 26 13-9 22-17 21-26C43 3 31 3 26 10c-4 6-9 11-11 16 5 1 13-3 17-11"
      />
    </svg>
  );
}
