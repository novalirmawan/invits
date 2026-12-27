import Link from "next/link";
import { brandClass } from "@/components/brand/fonts";
import { Logo } from "@/components/brand/logo";
import { Footer } from "@/components/landing/footer";

export default function InfoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${brandClass} min-h-svh`}>
      <header className="border-b border-invits-garis">
        <div className="mx-auto max-w-3xl px-5 py-4">
          <Link href="/" className="inline-block">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14">{children}</main>
      <Footer sectionBase="/" />
    </div>
  );
}
