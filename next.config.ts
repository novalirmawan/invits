import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const securityHeaders = [
  // Situs lain tidak boleh membungkus halaman Invits. Pratinjau tetap bisa.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Kode pribadi tamu di alamat undangan tidak ikut terkirim ke situs lain.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Hanya foto undangan di Supabase yang boleh diperkecil lewat Next.js.
    remotePatterns: supabaseUrl
      ? [new URL("/storage/v1/object/public/photos/**", supabaseUrl)]
      : [],
    // Isi file foto tidak pernah berubah, jadi simpan 31 hari.
    minimumCacheTTL: 60 * 60 * 24 * 31,
    // Hanya untuk Supabase yang dijalankan di komputer pengembang.
    dangerouslyAllowLocalIP: supabaseUrl?.startsWith("http://localhost:"),
  },
  experimental: {
    // Foto maksimal 2 MB, ditambah sedikit data formulir.
    serverActions: { bodySizeLimit: "2.2mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
