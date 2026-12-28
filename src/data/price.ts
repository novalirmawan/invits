/** Paket yang sedang dijual. Berlaku untuk satu undangan. */
export const currentPrice = {
  /** Rupiah */
  amount: 49_000,
  /** Lama masa aktif. Harus salah satu dari `activeMonths`. */
  months: 6,
};

/** "Rp49.000 untuk 6 bulan" */
export const priceText = `Rp${currentPrice.amount.toLocaleString("id-ID")} untuk ${currentPrice.months} bulan`;
