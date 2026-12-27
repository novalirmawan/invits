import type { LiveStatus } from "@/lib/invitation-status";

const styles: Record<LiveStatus, string> = {
  draft: "bg-stone-200 text-stone-800",
  trial: "bg-amber-100 text-amber-950",
  active: "bg-green-100 text-green-900",
  expired: "bg-red-100 text-red-900",
  suspended: "bg-red-100 text-red-900",
};

type Props = { status: LiveStatus; children: string };

export function StatusBadge({ status, children }: Props) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-sm font-medium ${styles[status]}`}
    >
      {children}
    </span>
  );
}
