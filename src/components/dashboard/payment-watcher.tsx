"use client";

import { useEffect, useState } from "react";
import type { Payment } from "@/lib/payments";
import { secondaryButtonClass } from "@/components/form-styles";

const EVERY_MS = 5_000;
/** Setelah sekitar 5 menit, cukup lewat tombol. */
const MAX_CHECKS = 60;

type Props = { check: () => Promise<Payment["status"] | null> };

/**
 * Mengecek pembayaran sendiri selama halaman ini terlihat. Halamannya ikut
 * berganti begitu statusnya berubah, karena `check` memperbarui isinya.
 */
export function PaymentWatcher({ check }: Props) {
  const [message, setMessage] = useState("");
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    let count = 0;
    let isBusy = false;
    const run = async () => {
      if (isBusy || document.hidden || count >= MAX_CHECKS) return;
      isBusy = true;
      count += 1;
      await check().catch(() => null);
      isBusy = false;
    };
    void run();
    const timer = setInterval(run, EVERY_MS);
    return () => clearInterval(timer);
  }, [check]);

  return (
    <div>
      <button
        type="button"
        disabled={isChecking}
        className={`${secondaryButtonClass} w-full sm:w-auto`}
        onClick={async () => {
          setIsChecking(true);
          setMessage("");
          const status = await check().catch(() => null);
          setIsChecking(false);
          if (status === "pending" || status === null) {
            setMessage(
              "Pembayaran belum kami terima. Kalau baru saja membayar, tunggu sebentar.",
            );
          }
        }}
      >
        {isChecking ? "Mengecek…" : "Saya Sudah Bayar"}
      </button>
      <p role="status" className="mt-2 text-sm text-invits-redup empty:hidden">
        {message}
      </p>
    </div>
  );
}
