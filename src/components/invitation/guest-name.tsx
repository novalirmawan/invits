import { Suspense } from "react";

type Props = {
  guestName: Promise<string | null>;
  /** Kelas tambahan untuk nama yang panjang, misalnya huruf lebih kecil */
  longClassName?: string;
};

/** Lebih dari ini, namanya butuh tiga baris atau lebih di sampul. */
const LONG_NAME = 30;

/** Nama tamu di sampul. Spasi kosong menjaga tempat selama nama dimuat. */
export function GuestName(props: Props) {
  return (
    <Suspense fallback={"\u00a0"}>
      <ResolvedName {...props} />
    </Suspense>
  );
}

async function ResolvedName({ guestName, longClassName }: Props) {
  const name = (await guestName) ?? "Tamu Undangan";
  return longClassName && name.length > LONG_NAME ? (
    <span className={longClassName}>{name}</span>
  ) : (
    name
  );
}
