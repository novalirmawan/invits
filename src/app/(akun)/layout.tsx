import Link from "next/link";

export default function AccountLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="min-h-svh bg-minimalis-gading px-6 py-10 text-minimalis-arang">
      <main className="mx-auto max-w-sm">
        <Link href="/" className="inline-flex min-h-11 items-center font-semibold">
          Invits
        </Link>
        {children}
      </main>
    </div>
  );
}
