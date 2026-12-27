import Image from "next/image";
import Link from "next/link";
import { onDemandBrandClass } from "@/components/brand/fonts-on-demand";
import { Logo } from "@/components/brand/logo";
import { primaryButtonClass } from "@/components/form-styles";

export default function NotFound() {
  return (
    <main
      className={`${onDemandBrandClass} flex min-h-svh flex-col items-center justify-center px-6 py-12 text-center`}
    >
      <Logo />
      <Image
        src="/landing/bunga.png"
        alt=""
        width={2172}
        height={724}
        sizes="16rem"
        className="mt-8 w-60"
      />
      <h1 className="mt-6 font-invits-serif text-4xl leading-tight font-semibold text-balance text-invits-cokelat-tua">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 text-invits-redup">
        Periksa kembali link yang Anda buka.
      </p>
      <Link href="/" className={`${primaryButtonClass} mt-7`}>
        Ke halaman utama
      </Link>
    </main>
  );
}
