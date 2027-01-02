import type { Payment } from "@/lib/payments";

const labels: Record<Payment["status"], [text: string, style: string]> = {
  pending: ["Menunggu", "bg-amber-100 text-amber-950"],
  paid: ["Lunas", "bg-green-100 text-green-900"],
  expired: ["Lewat waktu", "bg-stone-200 text-stone-800"],
  failed: ["Dibatalkan", "bg-stone-200 text-stone-800"],
  refunded: ["Dikembalikan", "bg-red-100 text-red-900"],
};

type Props = Pick<Payment, "status" | "is_sandbox">;

export function PaymentBadge({ status, is_sandbox }: Props) {
  const [text, style] = labels[status];
  return (
    <span className="inline-flex flex-wrap gap-1.5 text-sm font-medium">
      <span className={`rounded-full px-3 py-1 ${style}`}>{text}</span>
      {is_sandbox && (
        <span className="rounded-full bg-invits-krem px-3 py-1">Uji</span>
      )}
    </span>
  );
}
