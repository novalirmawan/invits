import { Suspense } from "react";

type Props = { guestName: Promise<string | null> };

/** Nama tamu di sampul. Spasi kosong menjaga tempat selama nama dimuat. */
export function GuestName({ guestName }: Props) {
  return (
    <Suspense fallback={"\u00a0"}>
      <ResolvedName guestName={guestName} />
    </Suspense>
  );
}

async function ResolvedName({ guestName }: Props) {
  return (await guestName) ?? "Tamu Undangan";
}
