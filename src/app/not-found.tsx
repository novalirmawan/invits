import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-2xl font-semibold">Halaman tidak ditemukan</h1>
      <p className="mt-2">Periksa kembali link yang Anda buka.</p>
      <Link
        href="/"
        className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4"
      >
        Ke halaman utama
      </Link>
    </main>
  );
}
