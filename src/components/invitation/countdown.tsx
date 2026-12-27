"use client";

import { useSyncExternalStore } from "react";

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}

const getSeconds = () => Math.floor(Date.now() / 1000);
// Server tidak tahu jam di HP tamu, jadi angka baru muncul di browser.
const getServerSeconds = () => null;

type Props = {
  target: string;
  className: string;
  numberClassName: string;
  labelClassName: string;
};

export function Countdown({
  target,
  className,
  numberClassName,
  labelClassName,
}: Props) {
  const now = useSyncExternalStore(subscribe, getSeconds, getServerSeconds);
  const left =
    now === null ? null : Math.floor(Date.parse(target) / 1000) - now;

  if (left !== null && left <= 0) {
    return (
      <p className="mt-6">
        Hari bahagia itu telah tiba. Terima kasih atas doa Anda.
      </p>
    );
  }

  const units: [string, number | null][] = [
    ["Hari", left && Math.floor(left / 86400)],
    ["Jam", left && Math.floor(left / 3600) % 24],
    ["Menit", left && Math.floor(left / 60) % 60],
    ["Detik", left && left % 60],
  ];

  return (
    <dl className={className}>
      {units.map(([label, value]) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className={labelClassName}>{label}</dt>
          <dd
            // Empat angka atau lebih: tema bisa mengecilkan hurufnya.
            data-panjang={(value !== null && value > 999) || undefined}
            className={`overflow-clip ${numberClassName}`}
          >
            {/* Kunci berganti bersama angkanya, supaya animasinya terulang. */}
            <span key={value} className="animasi-angka inline-block">
              {value === null ? "–" : String(value).padStart(2, "0")}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
