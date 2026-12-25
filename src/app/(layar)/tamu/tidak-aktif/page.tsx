import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Undangan sedang tidak aktif",
  robots: { index: false },
};

export default function InactivePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-minimalis-gading px-6 py-20 text-center text-minimalis-arang">
      <h1 className="text-2xl font-semibold text-balance">
        Undangan ini sedang tidak aktif
      </h1>
      <p className="mt-3 max-w-sm text-balance">
        Silakan hubungi pasangan yang mengundang Anda untuk informasi acaranya.
      </p>
    </main>
  );
}
