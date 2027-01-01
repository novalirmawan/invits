// Daftar nama tema saja, tanpa komponennya. Kalau komponennya ikut di sini,
// setiap halaman mengunduh huruf dan gaya milik semua tema.
//
// Menambah tema baru: buat komponennya, daftarkan di sini, lalu buat halaman
// <slug> di src/app/demo, (layar)/tamu, dan (layar)/dashboard/pratinjau/[id].
// Setelah itu tambahkan sampulnya di public/landing, isi landing.ts, dan baris
// tabel themes lewat migrasi.
export const themes = [
  { slug: "minimalis-elegan", name: "Minimalis Elegan" },
  { slug: "modern-mewah", name: "Modern Mewah" },
  { slug: "floral-garden", name: "Floral Garden" },
  { slug: "tradisional-sunda", name: "Tradisional Sunda" },
  { slug: "the-burgundy-heirloom", name: "The Burgundy Heirloom" },
  { slug: "the-golden-reel", name: "The Golden Reel" },
];
