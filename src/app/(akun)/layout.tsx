import Image from "next/image";
import Link from "next/link";
import { brandClass } from "@/components/brand/fonts";
import { Logo } from "@/components/brand/logo";

export default function AccountLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={`${brandClass} min-h-svh lg:grid lg:grid-cols-[1fr_1.1fr]`}>
      <div className="relative flex min-h-svh flex-col overflow-clip px-5 pt-5 pb-10 sm:px-8 lg:px-12 lg:pt-8">
        <header>
          <Link href="/" className="inline-flex min-h-11 items-center">
            <Logo />
          </Link>
        </header>
        <Image
          src="/landing/bunga.png"
          alt=""
          width={2172}
          height={724}
          sizes="20rem"
          className="pointer-events-none absolute top-1 -right-28 w-72 max-w-none rotate-20 lg:hidden"
        />
        <main className="relative mx-auto flex w-full max-w-md grow flex-col justify-center py-10">
          <div className="rounded-3xl border border-invits-garis bg-white p-6 shadow-[0_1.5rem_3rem_-2rem_rgb(66_42_31/0.35)] sm:p-9">
            {children}
          </div>
        </main>
      </div>
      <aside aria-label="Tentang Invits" className="relative hidden lg:block">
        <div className="sticky top-0 h-svh">
          <Image
            src="/landing/pasangan.jpg"
            alt=""
            fill
            // Foto mendatar dipotong tegak, jadi butuh yang lebih lebar.
            sizes="(min-width: 64rem) 100vw, 1px"
            className="object-cover object-[52%_50%]"
          />
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#2f1c13]/90 via-[#2f1c13]/60 to-transparent px-12 pt-40 pb-12 text-white">
            <p className="max-w-md font-invits-serif text-4xl leading-tight font-semibold">
              Undangan elegan untuk hari yang paling Anda nantikan.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
