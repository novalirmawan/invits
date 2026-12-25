import type { GiftAccount } from "@/types/invitation";

/** Isian amplop digital di formulir. Kolom yang tidak dipakai dibiarkan kosong. */
export type GiftInput = {
  id: string;
  type: GiftAccount["type"];
  provider: string;
  holder: string;
  number: string;
  address: string;
};

export const giftLimits = {
  provider: 100,
  holder: 100,
  // Lebih longgar dari nomor asli, karena spasi dan "-" boleh ikut ditempel.
  numberInput: 50,
  address: 500,
  count: 10,
};

export const giftTypes: Record<
  GiftInput["type"],
  { label: string; suggestions: string[] }
> = {
  bank: {
    label: "Rekening bank",
    suggestions: [
      "BCA",
      "Bank Mandiri",
      "BRI",
      "BNI",
      "BSI",
      "BTN",
      "CIMB Niaga",
      "Permata",
      "SeaBank",
      "Bank Jago",
    ],
  },
  ewallet: {
    label: "E-wallet",
    suggestions: ["GoPay", "OVO", "DANA", "ShopeePay", "LinkAja"],
  },
  address: { label: "Alamat kirim kado", suggestions: [] },
};

export function isGiftType(value: unknown): value is GiftInput["type"] {
  return typeof value === "string" && Object.hasOwn(giftTypes, value);
}

/** Buang spasi, titik, dan "-". `null` kalau bukan nomor yang wajar. */
export function parseAccountNumber(input: string): string | null {
  const digits = input.replace(/[\s.\-\u2010-\u2015]/g, "").replace(/^\+62/, "0");
  return /^\d{5,30}$/.test(digits) ? digits : null;
}
